package com.testmian.quiz_app.service;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.cloud.circuitbreaker.resilience4j.ReactiveResilience4JCircuitBreakerFactory;
import org.springframework.cloud.client.circuitbreaker.ReactiveCircuitBreaker;
import lombok.extern.slf4j.Slf4j;
import reactor.core.publisher.Mono;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.Random;

@Service
@Slf4j
public class ServiceCommunicationService {

    private static final Logger log = LoggerFactory.getLogger(ServiceCommunicationService.class);

    private final WebClient.Builder webClientBuilder;
    private final ReactiveResilience4JCircuitBreakerFactory circuitBreakerFactory;
    
    // Circuit breaker instances for each service
    private final ReactiveCircuitBreaker quizCreationCircuitBreaker;
    private final ReactiveCircuitBreaker questionBankCircuitBreaker;
    private final ReactiveCircuitBreaker authServiceCircuitBreaker;
    
    @Value("${app.service.quiz-creation.url:http://quiz-service:8083}")
    private String quizServiceUrl;
    
    @Value("${app.service.question-bank.url:http://quiz-access-control:8081}")
    private String questionBankServiceUrl;
    
    @Value("${app.service.auth.url:http://localhost:8082}")
    private String authServiceUrl;

    @Autowired
    public ServiceCommunicationService(WebClient.Builder webClientBuilder, 
                                      ReactiveResilience4JCircuitBreakerFactory circuitBreakerFactory) {
        this.webClientBuilder = webClientBuilder;
        this.circuitBreakerFactory = circuitBreakerFactory;
        
        // Initialize circuit breakers for each service
        this.quizCreationCircuitBreaker = circuitBreakerFactory.create("quiz-creation-service");
        this.questionBankCircuitBreaker = circuitBreakerFactory.create("question-bank-service");
        this.authServiceCircuitBreaker = circuitBreakerFactory.create("auth-service");
        
        log.info("ServiceCommunicationService initialized with WebClient and Circuit Breakers");
    }
    
    // Helper method to extract Authorization header from current request
    private String getAuthorizationHeader() {
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                String authHeader = request.getHeader("Authorization");
                log.debug("Extracted Authorization header: {}", authHeader != null ? "Bearer token present" : "No header found");
                return authHeader;
            }
        } catch (Exception e) {
            log.warn("Could not extract Authorization header: {}", e.getMessage());
        }
        return null;
    }
    

    // Method to validate assignment with Quiz Creation Service
    public Map<String, Object> validateAssignment(Long assignmentId) {
        log.info("ServiceCommunicationService.validateAssignment() - Validating assignment ID: {}", assignmentId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(quizServiceUrl + "/api/assignments/validate/{assignmentId}", assignmentId)
            .retrieve()
            .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), clientResponse -> {
                log.warn("Assignment validation returned error status: {}", clientResponse.statusCode());
                return clientResponse.bodyToMono(String.class)
                    .defaultIfEmpty("")
                    .flatMap(errorBody -> {
                        log.warn("Error body: {}", errorBody);
                        return Mono.error(new RuntimeException("Assignment validation failed: " + clientResponse.statusCode()));
                    });
            })
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        return quizCreationCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for validateAssignment, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockAssignmentValidation(assignmentId));
        }).block();
    }


    // Method to get quiz questions from Quiz Creation Service
    public List<Long> getQuizQuestionIds(Long assignmentId) {
        log.info("ServiceCommunicationService.getQuizQuestionIds() - Getting questions for assignment: {}", assignmentId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(quizServiceUrl + "/api/assignments/{assignmentId}/questions", assignmentId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        Map<String, Object> response = quizCreationCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getQuizQuestionIds, using fallback: {}", throwable.getMessage());
            return Mono.just(Map.of("questionIds", createMockQuestionIds()));
        }).block();
        
        // Extract questionIds from the response
        @SuppressWarnings("unchecked")
        List<?> rawQuestionIds = (List<?>) response.get("questionIds");
        
        if (rawQuestionIds == null || rawQuestionIds.isEmpty()) {
            log.warn("No question IDs found in response, using mock");
            return createMockQuestionIds();
        }
        
        // Convert integers to longs
        List<Long> questionIds = rawQuestionIds.stream()
            .map(obj -> {
                if (obj instanceof Integer) {
                    return ((Integer) obj).longValue();
                } else if (obj instanceof Long) {
                    return (Long) obj;
                } else {
                    log.warn("Unexpected question ID type: {}", obj.getClass().getName());
                    return 0L;
                }
            })
            .toList();
        
        log.info("Real question IDs received: {}", questionIds);
        return questionIds;
    }

    public Map<String, Object> getQuestionDetails(Long questionId) {
        log.info("ServiceCommunicationService.getQuestionDetails() - Getting details for question: {}", questionId);
        
        String authHeader = getAuthorizationHeader();
        WebClient.RequestHeadersSpec<?> requestSpec = webClientBuilder.build()
            .get()
            .uri(questionBankServiceUrl + "/api/questions/{questionId}", questionId);
        
        if (authHeader != null) {
            log.debug("Adding Authorization header to question details request");
            requestSpec = requestSpec.header("Authorization", authHeader);
        } else {
            log.warn("No Authorization header found for question details request - may fail if endpoint requires auth");
        }
        
        Mono<Map<String, Object>> call = requestSpec
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(5));
        
        // Wrap with circuit breaker
        Map<String, Object> result = questionBankCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getQuestionDetails, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockQuestionDetails(questionId));
        }).block();
        
        log.debug("Question details response for ID {}: {}", questionId, result);
        return result;
    }

    public List<Map<String, Object>> getQuestionOptions(Long questionId) {
        log.info("ServiceCommunicationService.getQuestionOptions() - Getting options for question: {}", questionId);
        
        @SuppressWarnings("unchecked")
        Mono<List<Map<String, Object>>> call = webClientBuilder.build()
            .get()
            .uri(questionBankServiceUrl + "/api/questions/{questionId}/options", questionId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
            .timeout(Duration.ofSeconds(5));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> options = questionBankCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getQuestionOptions, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockQuestionOptions());
        }).block();
        
        log.info("Successfully retrieved {} options for question {}", options != null ? options.size() : 0, questionId);
        return options;
    }

    public Map<String, Object> validateOption(Long optionId) {
        log.info("ServiceCommunicationService.validateOption() - Validating option: {}", optionId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(questionBankServiceUrl + "/api/options/{optionId}/validate", optionId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(5));
        
        // Wrap with circuit breaker
        Map<String, Object> response = questionBankCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for validateOption, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockOptionValidation(optionId));
        }).block();

            log.info("Option validation response for optionId {}: {}", optionId, response);

            if (response != null) {
                Object isCorrectObj = response.get("isCorrect");
                if (isCorrectObj == null) {
                    isCorrectObj = response.get("is_correct");
                }
                if (isCorrectObj == null) {
                    isCorrectObj = response.get("correct");
                }

                if (isCorrectObj != null) {
                    Boolean isCorrect = null;
                    if (isCorrectObj instanceof Boolean) {
                        isCorrect = (Boolean) isCorrectObj;
                    } else if (isCorrectObj instanceof Integer) {
                        isCorrect = ((Integer) isCorrectObj) == 1;
                    } else if (isCorrectObj instanceof Long) {
                        isCorrect = ((Long) isCorrectObj) == 1L;
                    } else if (isCorrectObj instanceof String) {
                        isCorrect = Boolean.parseBoolean((String) isCorrectObj) || "1".equals(isCorrectObj) || "true".equalsIgnoreCase((String) isCorrectObj);
                    }
                    
                    if (isCorrect != null) {
                        response.put("isCorrect", isCorrect);
                        log.debug("Normalized isCorrect value: {} -> {}", isCorrectObj, isCorrect);
                    }
                }

                Object marksObj = response.get("marks");
                if (marksObj != null && !(marksObj instanceof Float) && !(marksObj instanceof Double)) {
                    try {
                        if (marksObj instanceof Number) {
                            response.put("marks", ((Number) marksObj).floatValue());
                        } else if (marksObj instanceof String) {
                            response.put("marks", Float.parseFloat((String) marksObj));
                        }
                    } catch (Exception e) {
                        log.warn("Could not normalize marks value: {}", marksObj);
                    }
                }
            }
            
        return response;
    }

    public Map<String, Object> getCandidateInfo(Long candidateId) {
        log.info("ServiceCommunicationService.getCandidateInfo() - Getting candidate info: {}", candidateId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(authServiceUrl + "/auth/user/{candidateId}", candidateId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10))
            .doOnError(error -> log.error("Error fetching candidate info for ID {}: {}", candidateId, error.getMessage()));
        
        // Wrap with circuit breaker
        Map<String, Object> response = authServiceCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getCandidateInfo, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockCandidateInfo(candidateId));
        }).block();

        if (response != null) {
            Boolean isMockData = (Boolean) response.get("isMockData");
            if (Boolean.TRUE.equals(isMockData)) {
                log.warn("Response is marked as mock data for candidateId: {}, will try to extract anyway", candidateId);
            }

            String candidateName = (String) response.get("candidateName");
            if (candidateName == null) candidateName = (String) response.get("fullName");
            if (candidateName == null) candidateName = (String) response.get("name");
            
            String candidateEmail = (String) response.get("candidateEmail");
            if (candidateEmail == null) candidateEmail = (String) response.get("email");

            if ((candidateName != null && !candidateName.equals("Unknown") && !candidateName.equals("John Doe") && !candidateName.startsWith("MOCK_USER_")) ||
                (candidateEmail != null && !candidateEmail.equals("unknown@example.com") && !candidateEmail.contains("mock.user") && !candidateEmail.contains("john.doe"))) {
                log.info("Successfully retrieved candidate info for ID {}: {} ({})",
                    candidateId, candidateName, candidateEmail);
                return response;
            } else {
                log.warn("Candidate info response does not contain valid name/email for candidateId: {}, response: {}", candidateId, response);
                return response;
            }
        } else {
            log.warn("Null response from auth service for candidate ID: {}", candidateId);
            return createMockCandidateInfo(candidateId);
        }
    }
    

    public List<Map<String, Object>> getRandomizedQuestions(Integer categoryId, String difficultyKey, int limit) {
        log.info("ServiceCommunicationService.getRandomizedQuestions() - Fetching randomized questions: categoryId={}, difficultyKey={}, limit={}", 
                 categoryId, difficultyKey, limit);
        
        StringBuilder uriBuilder = new StringBuilder(questionBankServiceUrl + "/api/questions/randomized");
        List<String> params = new ArrayList<>();
        if (categoryId != null) {
            params.add("categoryId=" + categoryId);
        }
        if (difficultyKey != null && !difficultyKey.isEmpty()) {
            params.add("difficultyKey=" + difficultyKey);
        }
        params.add("limit=" + limit);
        
        if (!params.isEmpty()) {
            uriBuilder.append("?").append(String.join("&", params));
        }
        
        @SuppressWarnings("unchecked")
        Mono<List<Map<String, Object>>> call = webClientBuilder.build()
            .get()
            .uri(uriBuilder.toString())
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> questions = questionBankCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getRandomizedQuestions, using fallback: {}", throwable.getMessage());
            return Mono.just(new ArrayList<>());
        }).block();
        
        if (questions == null) {
            questions = new ArrayList<>();
        }

        List<Map<String, Object>> questionsWithOptions = new ArrayList<>();
        for (Map<String, Object> question : questions) {
            try {
                Object questionIdObj = question.get("questionId");
                Long questionId = null;
                
                if (questionIdObj instanceof Integer) {
                    questionId = ((Integer) questionIdObj).longValue();
                } else if (questionIdObj instanceof Long) {
                    questionId = (Long) questionIdObj;
                } else if (questionIdObj instanceof Number) {
                    questionId = ((Number) questionIdObj).longValue();
                }
                
                if (questionId != null) {
                    List<Map<String, Object>> options = getQuestionOptions(questionId);
                    question.put("options", options);
                }
                
                questionsWithOptions.add(question);
            } catch (Exception e) {
                log.warn("Error fetching options for question: {}", e.getMessage());
                questionsWithOptions.add(question);
            }
        }
        
        if (questionsWithOptions.isEmpty()) {
            log.warn("No randomized questions found: categoryId={}, difficultyKey={}, limit={}", 
                     categoryId, difficultyKey, limit);
        } else {
            log.info("Successfully fetched {} randomized questions", questionsWithOptions.size());
        }
        return questionsWithOptions;
    }

    public List<Map<String, Object>> getQuestionsByIds(List<Long> questionIds) {
        log.info("ServiceCommunicationService.getQuestionsByIds() - Getting questions for IDs: {} (from quiz_questions snapshot)", questionIds);
        
        @SuppressWarnings("unchecked")
        Mono<List<Map<String, Object>>> call = webClientBuilder.build()
            .post()
            .uri(questionBankServiceUrl + "/api/questions/batch")
            .bodyValue(questionIds)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<List<Map<String, Object>>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> questions = questionBankCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getQuestionsByIds, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockQuestions(questionIds));
        }).block();

        log.info("Processing {} questions to add missing options", questions.size());
        for (int i = 0; i < questions.size(); i++) {
            Map<String, Object> question = questions.get(i);
            Object questionIdObj = question.get("questionId");
            Long questionId;

            if (questionIdObj instanceof Long) {
                questionId = (Long) questionIdObj;
            } else if (questionIdObj instanceof Integer) {
                questionId = ((Integer) questionIdObj).longValue();
            } else if (questionIdObj instanceof Number) {
                questionId = ((Number) questionIdObj).longValue();
            } else {
                log.warn("Invalid questionId type: {}, skipping options fetch", questionIdObj.getClass().getName());
                continue;
            }

            if (question.get("options") == null) {
                log.info("Fetching options for question ID: {}", questionId);
                List<Map<String, Object>> options = getQuestionOptions(questionId);
                question.put("options", options);
                log.info("Added {} options for question {}", options.size(), questionId);
            } else {
                log.info("Options already included for question {}", questionId);
            }
        }
        
        return questions;
    }

    private Map<String, Object> createMockAssignmentValidation(Long assignmentId) {
        Map<String, Object> response = new HashMap<>();
        response.put("assignmentId", assignmentId);
        response.put("isValid", true);
        response.put("quizId", 1L);
        response.put("candidateId", 1L);
        response.put("status", "ACTIVE"); // Use ACTIVE instead of ASSIGNED for time window system
        response.put("quizTitle", "Java Programming Quiz");
        response.put("durationMinutes", 30);
        response.put("message", "Assignment is valid and active (MOCK DATA)");
        // Add time window fields for mock data
        response.put("startTime", LocalDateTime.now().minusHours(1));
        response.put("endTime", LocalDateTime.now().plusHours(1));
        return response;
    }


    private List<Long> createMockQuestionIds() {
        List<Long> questionIds = new ArrayList<>();
        questionIds.add(1L);
        questionIds.add(2L);
        questionIds.add(3L);
        questionIds.add(4L);
        questionIds.add(5L);
        return questionIds;
    }

    private Map<String, Object> createMockQuestionDetails(Long questionId) {
        Map<String, Object> details = new HashMap<>();
        details.put("questionId", questionId);
        details.put("questionText", "What is the default value of a local variable in Java?");
        details.put("categoryId", 1L);
        details.put("questionTypeId", 1L);
        details.put("difficultyId", 1L);
        details.put("marks", 1.0f);
        details.put("isActive", true);
        return details;
    }

    private List<Map<String, Object>> createMockQuestionOptions() {
        List<Map<String, Object>> options = new ArrayList<>();
        
        Map<String, Object> option1 = new HashMap<>();
        option1.put("optionId", 1L);
        option1.put("questionId", 1L);
        option1.put("optionText", "null");
        option1.put("isCorrect", false);
        options.add(option1);
        
        Map<String, Object> option2 = new HashMap<>();
        option2.put("optionId", 2L);
        option2.put("questionId", 1L);
        option2.put("optionText", "0");
        option2.put("isCorrect", false);
        options.add(option2);
        
        Map<String, Object> option3 = new HashMap<>();
        option3.put("optionId", 3L);
        option3.put("questionId", 1L);
        option3.put("optionText", "No default value");
        option3.put("isCorrect", true);
        options.add(option3);
        
        Map<String, Object> option4 = new HashMap<>();
        option4.put("optionId", 4L);
        option4.put("questionId", 1L);
        option4.put("optionText", "Depends on type");
        option4.put("isCorrect", false);
        options.add(option4);
        
        return options;
    }

    private Map<String, Object> createMockOptionValidation(Long optionId) {
        Map<String, Object> response = new HashMap<>();
        response.put("isValid", true);
        response.put("isCorrect", optionId == 3L); // Mock: option 3 is correct
        response.put("marks", 1.0f);
        response.put("optionId", optionId);
        return response;
    }

    private Map<String, Object> createMockCandidateInfo(Long candidateId) {
        Map<String, Object> response = new HashMap<>();
        response.put("candidateId", candidateId);
        response.put("candidateName", "MOCK_USER_" + candidateId);
        response.put("candidateEmail", "mock.user." + candidateId + "@example.com");
        response.put("role", "CANDIDATE");
        response.put("status", "ACTIVE");
        response.put("isMockData", true); // Flag to identify mock data
        log.debug("Created mock candidate info for ID {}: {} ({})",
            candidateId, response.get("candidateName"), response.get("candidateEmail"));
        return response;
    }

    private List<Map<String, Object>> createMockQuestions(List<Long> questionIds) {
        List<Map<String, Object>> questions = new ArrayList<>();
        for (Long questionId : questionIds) {
            Map<String, Object> question = createMockQuestionDetails(questionId);
            List<Map<String, Object>> options = createMockQuestionOptions();
            question.put("options", options);
            questions.add(question);
        }
        return questions;
    }


    public Map<String, Object> getAssignmentById(Long assignmentId) {
        log.info("ServiceCommunicationService.getAssignmentById() - Getting assignment: {}", assignmentId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(quizServiceUrl + "/api/assignments/{assignmentId}", assignmentId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        Map<String, Object> response = quizCreationCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getAssignmentById, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockAssignment(assignmentId));
        }).block();
        
        log.info("Real assignment data received: {}", response);
        return response;
    }

    public Map<String, Object> getUserInfo(Long userId) {
        log.info("ServiceCommunicationService.getUserInfo() - Getting user info: {}", userId);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .get()
            .uri(authServiceUrl + "/auth/user/{userId}", userId)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        Map<String, Object> response = authServiceCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for getUserInfo, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockUserInfo(userId));
        }).block();
        
        log.info("User info received for userId {}: {}", userId, response);
        return response;
    }
    
    private Map<String, Object> createMockUserInfo(Long userId) {
        Map<String, Object> user = new HashMap<>();
        user.put("userId", userId);
        user.put("email", "admin@example.com");
        user.put("fullName", "Admin User");
        user.put("isMockData", true);
        return user;
    }
    
    private Map<String, Object> createMockAssignment(Long assignmentId) {
        Map<String, Object> assignment = new HashMap<>();
        assignment.put("assignmentId", assignmentId);
        assignment.put("quizId", 1L);
        assignment.put("candidateId", 1L);
        assignment.put("quizTitle", "Java Programming Quiz");
        assignment.put("status", "ASSIGNED");
        assignment.put("assignedAt", "2025-01-15T10:00:00");
        assignment.put("expiresAt", "2025-01-16T10:00:00");
        
        return assignment;
    }


    public boolean updateAssignmentStatus(Long assignmentId, String statusKey) {
        log.info("ServiceCommunicationService.updateAssignmentStatus() - Updating assignment {} to status: {}",
                 assignmentId, statusKey);
        
        String uri = String.format("%s/api/assignments/%d/status?statusKey=%s",
                                 quizServiceUrl, assignmentId, statusKey);
        
        log.info("ServiceCommunicationService.updateAssignmentStatus() - Making PUT request to: {}", uri);
        
        Mono<Map<String, Object>> call = webClientBuilder.build()
            .put()
            .uri(uri)
            .retrieve()
            .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
            .timeout(Duration.ofSeconds(10));
        
        // Wrap with circuit breaker
        @SuppressWarnings("unchecked")
        Map<String, Object> response = quizCreationCircuitBreaker.run(call, throwable -> {
            log.warn("Circuit breaker opened for updateAssignmentStatus, using fallback: {}", throwable.getMessage());
            return Mono.just(createMockUpdateResponse(assignmentId, statusKey));
        }).block();
        
        log.info("ServiceCommunicationService.updateAssignmentStatus() - Response received: {}", response);
        
        // Check if the update was successful
        boolean success = Boolean.TRUE.equals(response.get("success")) ||
                        "Assignment status updated successfully".equals(response.get("message")) ||
                        response.containsKey("assignmentId");
        
        log.info("ServiceCommunicationService.updateAssignmentStatus() - Update considered successful: {}", success);
        return success;
    }
    
    private Map<String, Object> createMockUpdateResponse(Long assignmentId, String statusKey) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("assignmentId", assignmentId);
        response.put("statusKey", statusKey);
        response.put("message", "Assignment status updated successfully (MOCK RESPONSE)");
        return response;
    }

    public boolean markMagicLinkAsUsed(Long assignmentId) {
        log.info("ServiceCommunicationService.markMagicLinkAsUsed() - Marking magic link as used for assignment: {}", assignmentId);
        
        try {
            String uri = quizServiceUrl + "/api/assignments/" + assignmentId + "/mark-magic-link-used";
            log.info("ServiceCommunicationService.markMagicLinkAsUsed() - Making PUT request to: {}", uri);
            
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClientBuilder.build()
                .put()
                .uri(uri)
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorReturn(new HashMap<>())
                .block();
            
            log.info("ServiceCommunicationService.markMagicLinkAsUsed() - Response received: {}", response);

            boolean success = response != null && Boolean.TRUE.equals(response.get("success"));
            log.info("ServiceCommunicationService.markMagicLinkAsUsed() - Magic link marked as used: {}", success);
            return success;
        } catch (Exception e) {
            log.error("ServiceCommunicationService.markMagicLinkAsUsed() - Failed to mark magic link as used: {}", e.getMessage(), e);
            return false;
        }
    }

    public Map<String, Object> getQuizDetails(Long quizId) {
        log.info("ServiceCommunicationService.getQuizDetails() - Getting quiz details for quiz ID: {}", quizId);
        
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClientBuilder.build()
                .get()
                .uri(quizServiceUrl + "/api/quizzes/{quizId}/details", quizId)
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorReturn(new HashMap<>())
                .block();
            
            log.info("Quiz details response received: {}", response);
            return response != null ? response : new HashMap<>();
        } catch (Exception e) {
            log.warn("Failed to get quiz details from service: {}", e.getMessage());
            return new HashMap<>();
        }
    }

    public Map<String, Object> getQuizSummaryFromCreationService(Long quizId) {
        log.info("ServiceCommunicationService.getQuizSummaryFromCreationService() - Getting quiz summary for quiz ID: {}", quizId);
        log.info("DEBUG: Quiz service URL: {}", quizServiceUrl);
        log.info("DEBUG: Full URI: {}/api/quizzes/{}/summary", quizServiceUrl, quizId);
        
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClientBuilder.build()
                .get()
                .uri(quizServiceUrl + "/api/quizzes/{quizId}/summary", quizId)
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorReturn(createMockQuizSummaryResponse(quizId))
                .block();
            
            log.info("DEBUG: Real quiz summary response received: {}", response);
            log.info("DEBUG: Response type: {}", response != null ? response.getClass().getName() : "null");
            return response;
        } catch (Exception e) {
            log.error("DEBUG: Exception in getQuizSummaryFromCreationService: {}", e.getMessage(), e);
            log.warn("Failed to get quiz summary from service, using mock: {}", e.getMessage());
            return createMockQuizSummaryResponse(quizId);
        }
    }

    public Long getTotalQuizzesCount() {
        log.info("ServiceCommunicationService.getTotalQuizzesCount() - Getting total quizzes count");
        
        try {
            Map<String, Object> response = webClientBuilder.build()
                .get()
                .uri(quizServiceUrl + "/api/quizzes/count")
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(5))
                .retry(2)
                .onErrorReturn(Map.of("count", 0L))
                .block();
                
            Object count = response.get("count");
            if (count instanceof Number) {
                return ((Number) count).longValue();
            }
            return 0L;
        } catch (Exception e) {
            log.warn("Failed to get total quizzes count from service, using mock: {}", e.getMessage());
            return 0L;
        }
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> getAllCandidates() {
        log.info("ServiceCommunicationService.getAllCandidates() - Getting all candidates from: {}/candidates", authServiceUrl);
        try {
            String authHeader = getAuthorizationHeader();
            WebClient webClient = webClientBuilder.build();
            
            if (authHeader != null) {
                log.debug("Adding Authorization header to candidates request");
                webClient = webClient.mutate()
                    .defaultHeader("Authorization", authHeader)
                    .build();
            } else {
                log.debug("No Authorization header available for candidates request");
            }
            
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> candidates = webClient
                .get()
                .uri(authServiceUrl + "/candidates")
                .retrieve()
                .onStatus(status -> status.is4xxClientError() || status.is5xxServerError(), clientResponse -> {
                    log.warn("Failed to get candidates from auth service: HTTP {}", clientResponse.statusCode());
                    return clientResponse.bodyToMono(String.class)
                        .defaultIfEmpty("")
                        .flatMap(errorBody -> {
                            log.warn("Error body: {}", errorBody);
                            return Mono.error(new RuntimeException("Failed to get candidates: " + clientResponse.statusCode()));
                        });
                })
                .bodyToMono(List.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorResume(error -> {
                    log.error("Error getting candidates from auth service: {}", error.getMessage(), error);
                    return Mono.just(new ArrayList<>());
                })
                .block();
            
            if (candidates == null) {
                log.warn("Candidates list is null from auth service");
                candidates = new ArrayList<>();
            }
            
            log.info("Retrieved {} candidates from auth service", candidates.size());
            if (candidates.size() > 0) {
                log.debug("First candidate sample: {}", candidates.get(0));
            }
            return candidates;
        } catch (Exception e) {
            log.error("Error getting all candidates: {}", e.getMessage(), e);
            e.printStackTrace();
            return new ArrayList<>();
        }
    }

    public Long getTotalCandidatesCount() {
        log.info("ServiceCommunicationService.getTotalCandidatesCount() - Getting total candidates count");
        
        try {
            Map<String, Object> response = webClientBuilder.build()
                .get()
                .uri(authServiceUrl + "/api/users/count?role=CANDIDATE")
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(5))
                .retry(2)
                .onErrorReturn(Map.of("count", 0L))
                .block();
                
            Object count = response.get("count");
            if (count instanceof Number) {
                return ((Number) count).longValue();
            }
            return 0L;
        } catch (Exception e) {
            log.warn("Failed to get total candidates count from service, using mock: {}", e.getMessage());
            return 0L;
        }
    }

    public Long getTotalQuestionsCount() {
        log.info("ServiceCommunicationService.getTotalQuestionsCount() - Getting total questions count");
        
        try {
            Map<String, Object> response = webClientBuilder.build()
                .get()
                .uri(questionBankServiceUrl + "/api/questions/count")
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(5))
                .retry(2)
                .onErrorReturn(Map.of("count", 0L))
                .block();
                
            Object count = response.get("count");
            if (count instanceof Number) {
                return ((Number) count).longValue();
            }
            return 0L;
        } catch (Exception e) {
            log.warn("Failed to get total questions count from service, using mock: {}", e.getMessage());
            return 0L;
        }
    }
    
    
    private Map<String, Object> createMockQuizSummaryResponse(Long quizId) {
        Map<String, Object> response = new HashMap<>();
        response.put("quizId", quizId);
        response.put("assignments", new ArrayList<>());
        response.put("message", "Quiz summary (MOCK DATA)");
        return response;
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> getAllAssignments() {
        log.info("ServiceCommunicationService.getAllAssignments() - Getting all assignments");
        try {
            String authHeader = getAuthorizationHeader();
            WebClient webClient = webClientBuilder.build();
            
            if (authHeader != null) {
                webClient = webClient.mutate()
                    .defaultHeader("Authorization", authHeader)
                    .build();
            }
            
            List<Map<String, Object>> assignments = webClient
                .get()
                .uri(quizServiceUrl + "/api/assignments")
                .retrieve()
                .bodyToMono(List.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorReturn(new ArrayList<>())
                .block();
            
            if (assignments == null) {
                assignments = new ArrayList<>();
            }
            
            log.info("Retrieved {} assignments from quiz service", assignments.size());
            return assignments;
        } catch (Exception e) {
            log.error("Error getting all assignments: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    public Map<String, Long> getActiveInactiveQuizCounts() {
        log.info("ServiceCommunicationService.getActiveInactiveQuizCounts() - Getting quiz counts");
        try {
            String authHeader = getAuthorizationHeader();
            WebClient webClient = webClientBuilder.build();
            
            if (authHeader != null) {
                webClient = webClient.mutate()
                    .defaultHeader("Authorization", authHeader)
                    .build();
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> response = webClient
                .get()
                .uri(quizServiceUrl + "/api/quizzes/counts")
                .retrieve()
                .bodyToMono(Map.class)
                .timeout(Duration.ofSeconds(10))
                .retry(2)
                .onErrorReturn(Map.of("active", 0L, "inactive", 0L))
                .block();
            
            Map<String, Long> counts = new HashMap<>();
            Object activeObj = response != null ? response.get("active") : null;
            Object inactiveObj = response != null ? response.get("inactive") : null;
            
            counts.put("active", activeObj instanceof Number ? ((Number) activeObj).longValue() : 0L);
            counts.put("inactive", inactiveObj instanceof Number ? ((Number) inactiveObj).longValue() : 0L);
            
            log.info("Retrieved quiz counts: {} active, {} inactive", counts.get("active"), counts.get("inactive"));
            return counts;
        } catch (Exception e) {
            log.warn("Failed to get quiz counts from service, using fallback: {}", e.getMessage());
            return Map.of("active", 0L, "inactive", 0L);
        }
    }
}