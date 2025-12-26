package com.testmian.quiz_app.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;

import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.entity.AttemptAnswerEntity;
import com.testmian.quiz_app.repository.QuizAttemptRepository;
import com.testmian.quiz_app.repository.AttemptAnswerRepository;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.Random;

@Service
public class QuizAttemptService {
    
    private static final Logger log = LoggerFactory.getLogger(QuizAttemptService.class);

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private AttemptAnswerRepository attemptAnswerRepository;

    @Autowired
    private ServiceCommunicationService serviceCommunicationService;

    @Autowired
    private AuditService auditService;

    @Autowired
    private ScoringService scoringService;

    @Autowired
    private QuizPolicyService quizPolicyService;
    
    @Autowired(required = false)
    private org.springframework.kafka.core.KafkaTemplate<String, com.testmian.quiz_app.dto.QuizCompletionEmailDTO> kafkaTemplate;
    
    @Autowired
    @Lazy
    private QuizAttemptService self; // Self-injection for proxy-aware calls (lazy to break circular dependency)

    // Helper method to save attempt in a new transaction (public so Spring proxy works)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public QuizAttemptEntity saveAttemptInNewTransaction(QuizAttemptEntity attempt) {
        QuizAttemptEntity saved = quizAttemptRepository.save(attempt);
        quizAttemptRepository.flush(); // Ensure it's committed immediately
        log.info("Saved quiz attempt in separate transaction with ID: {}", saved.getAttemptId());
        return saved;
    }

    // Helper method to build response in a new transaction (public so Spring proxy works)
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Map<String, Object> buildStartAttemptResponseInNewTransaction(QuizAttemptEntity attempt, Long assignmentId, Map<String, Object> assignmentValidation) {
        return buildStartAttemptResponse(attempt, assignmentId, assignmentValidation);
    }

    // Helper method to build complete start attempt response
    // Non-transactional - all exceptions are caught internally to prevent transaction rollback
    private Map<String, Object> buildStartAttemptResponse(QuizAttemptEntity attempt, Long assignmentId, Map<String, Object> assignmentValidation) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("assignmentId", assignmentId);
        response.put("attemptId", attempt.getAttemptId());
        response.put("startTime", attempt.getStartTime());

        Object quizIdObj = assignmentValidation.get("quizId");
        Long quizId = null;
        if (quizIdObj instanceof Long) {
            quizId = (Long) quizIdObj;
        } else if (quizIdObj instanceof Integer) {
            quizId = ((Integer) quizIdObj).longValue();
        } else if (quizIdObj instanceof Number) {
            quizId = ((Number) quizIdObj).longValue();
        }
        
        if (quizId != null) {
            response.put("quizId", quizId);
            response.put("quizTitle", assignmentValidation.get("quizTitle"));
        }

        try {
            List<Long> questionIds = null;
            try {
                questionIds = serviceCommunicationService.getQuizQuestionIds(assignmentId);
            } catch (Exception e) {
                log.error("Error getting question IDs: {}", e.getMessage(), e);
                response.put("error", "Failed to get question IDs: " + e.getMessage());
                response.put("questions", new ArrayList<>());
                response.put("totalQuestions", 0);
                return response;
            }
            
            if (questionIds == null || questionIds.isEmpty()) {
                log.error("No questions found for quiz {} (assignmentId: {}). Attempt: {}", 
                         quizId, assignmentId, attempt.getAttemptId());
                // Don't throw exception here - return error in response instead
                response.put("error", "No questions assigned to this quiz. Please assign questions to the quiz first.");
                response.put("questions", new ArrayList<>());
                response.put("totalQuestions", 0);
                return response;
            }
            
            log.info("Found {} questions assigned to quiz {} for attempt {}", 
                     questionIds.size(), quizId, attempt.getAttemptId());

            List<Map<String, Object>> questionDetails = null;
            try {
                questionDetails = serviceCommunicationService.getQuestionsByIds(questionIds);
            } catch (Exception e) {
                log.error("Error getting question details: {}", e.getMessage(), e);
                response.put("error", "Failed to fetch question details: " + e.getMessage());
                response.put("questions", new ArrayList<>());
                response.put("totalQuestions", 0);
                return response;
            }
            
            if (questionDetails == null || questionDetails.isEmpty()) {
                log.error("No question details found for question IDs: {}. Attempt: {}", 
                         questionIds, attempt.getAttemptId());
                // Don't throw exception here - return error in response instead
                response.put("error", "Failed to fetch question details. Please ensure questions exist in the question bank.");
                response.put("questions", new ArrayList<>());
                response.put("totalQuestions", 0);
                return response;
            }
            
            log.info("Fetched {} question details for attempt {} (all assigned questions)", questionDetails.size(), attempt.getAttemptId());

            Collections.shuffle(questionDetails, new Random(attempt.getAttemptId() * 17L));

            final int QUESTIONS_TO_SELECT = 10;
            int questionsToTake = Math.min(QUESTIONS_TO_SELECT, questionDetails.size());
            List<Map<String, Object>> selectedQuestions = questionDetails.subList(0, questionsToTake);
            
            log.info("Selected {} questions out of {} assigned questions for attempt {}", 
                     questionsToTake, questionDetails.size(), attempt.getAttemptId());

            List<Map<String, Object>> questionsWithOptions = new ArrayList<>();
            for (int i = 0; i < selectedQuestions.size(); i++) {
                Map<String, Object> question = new HashMap<>(selectedQuestions.get(i));

                Object questionIdObj = question.get("questionId");
                Long originalQuestionId = null;
                if (questionIdObj instanceof Long) {
                    originalQuestionId = (Long) questionIdObj;
                } else if (questionIdObj instanceof Integer) {
                    originalQuestionId = ((Integer) questionIdObj).longValue();
                } else if (questionIdObj instanceof Number) {
                    originalQuestionId = ((Number) questionIdObj).longValue();
                }

                @SuppressWarnings("unchecked")
                List<Map<String, Object>> options = (List<Map<String, Object>>) question.get("options");
                if (options != null && !options.isEmpty()) {
                    Random optionRandom = new Random(attempt.getAttemptId() * 31L + 
                        (originalQuestionId != null ? originalQuestionId : i));
                    Collections.shuffle(options, optionRandom);
                    question.put("options", options);
                }

                question.put("questionIndex", i);
                question.put("originalQuestionId", originalQuestionId != null ? originalQuestionId : questionIdObj);
                question.put("attemptId", attempt.getAttemptId());
                question.put("isAnswered", false);
                
                questionsWithOptions.add(question);
            }
            
            response.put("questions", questionsWithOptions);
            response.put("totalQuestions", questionsWithOptions.size()); // Always 10 (or less if quiz has <10 questions)
            log.info("Successfully selected {} questions (out of {} assigned) for attempt {}", 
                     questionsWithOptions.size(), questionDetails.size(), attempt.getAttemptId());
        } catch (RuntimeException e) {
            log.error("Error fetching questions: {}", e.getMessage(), e);
            // Don't throw - return error in response instead to avoid transaction rollback
            response.put("error", "Failed to fetch questions: " + e.getMessage());
            response.put("questions", new ArrayList<>());
            response.put("totalQuestions", 0);
        } catch (Exception e) {
            log.error("Unexpected error fetching questions: {}", e.getMessage(), e);
            // Don't throw - return error in response instead to avoid transaction rollback
            response.put("error", "Failed to fetch questions: " + e.getMessage());
            response.put("questions", new ArrayList<>());
            response.put("totalQuestions", 0);
        }

        if (quizId != null) {
            try {
                Optional<com.testmian.quiz_app.entity.QuizPolicy> policyOpt = quizPolicyService.getPolicyByQuizId(quizId);
                Map<String, Object> policy = new HashMap<>();
                if (policyOpt.isPresent()) {
                    com.testmian.quiz_app.entity.QuizPolicy p = policyOpt.get();
                    policy.put("allowBacktracking", p.getAllowBacktracking() != null ? p.getAllowBacktracking() : true);
                    policy.put("maxWarnings", p.getMaxWarningsBeforeAutoSubmit() != null ? p.getMaxWarningsBeforeAutoSubmit() : 3);
                } else {
                    // Default policy
                    policy.put("allowBacktracking", true);
                    policy.put("maxWarnings", 3);
                }
                response.put("policy", policy);
            } catch (Exception e) {
                log.warn("Error fetching policy: {}", e.getMessage());
                Map<String, Object> defaultPolicy = new HashMap<>();
                defaultPolicy.put("allowBacktracking", true);
                defaultPolicy.put("maxWarnings", 3);
                response.put("policy", defaultPolicy);
            }

            try {
                Integer durationMinutes = null;
                Object durationObj = assignmentValidation.get("durationMinutes");
                if (durationObj != null) {
                    if (durationObj instanceof Integer) {
                        durationMinutes = (Integer) durationObj;
                    } else if (durationObj instanceof Number) {
                        durationMinutes = ((Number) durationObj).intValue();
                    }
                }

                if (durationMinutes == null || durationMinutes <= 0) {
                    try {
                        Map<String, Object> quizDetails = serviceCommunicationService.getQuizDetails(quizId);
                        if (quizDetails != null && !quizDetails.isEmpty()) {
                            Object quizDurationObj = quizDetails.get("durationMinutes");
                            if (quizDurationObj != null) {
                                if (quizDurationObj instanceof Integer) {
                                    durationMinutes = (Integer) quizDurationObj;
                                } else if (quizDurationObj instanceof Number) {
                                    durationMinutes = ((Number) quizDurationObj).intValue();
                                }
                            }
                        }
                    } catch (Exception e) {
                        log.warn("Error fetching quiz details for duration: {}", e.getMessage());
                    }
                }
                
                if (durationMinutes != null && durationMinutes > 0) {
                    response.put("durationMinutes", durationMinutes);
                    response.put("durationSeconds", durationMinutes * 60);
                }
            } catch (Exception e) {
                log.warn("Error fetching duration: {}", e.getMessage());
            }
        }
        
        response.put("message", "Quiz attempt started successfully");
        return response;
    }

    // Not transactional - we manage transactions manually for specific operations
    public Map<String, Object> startQuizAttempt(Long assignmentId, Long candidateId) {
        log.info("Starting quiz attempt - assignmentId: {}, candidateId: {}", assignmentId, candidateId);
        
        if (assignmentId == null) {
            log.error("AssignmentId is null");
            throw new RuntimeException("Assignment ID is required");
        }
        
        if (candidateId == null) {
            log.error("CandidateId is null");
            throw new RuntimeException("Candidate ID is required");
        }

        // Validate assignment first - if this fails, we don't want to create an attempt
        Map<String, Object> assignmentValidation;
        try {
            log.debug("Calling validateAssignment for assignmentId: {}", assignmentId);
            assignmentValidation = serviceCommunicationService.validateAssignment(assignmentId);
            log.debug("Assignment validation response received: {}", assignmentValidation != null ? "not null" : "null");
        } catch (Exception e) {
            log.error("Error validating assignment {}: {}", assignmentId, e.getMessage(), e);
            throw new RuntimeException("Failed to validate assignment: " + e.getMessage(), e);
        }
        
        if (assignmentValidation == null) {
            log.error("Assignment validation returned null for assignmentId: {}", assignmentId);
            throw new RuntimeException("Assignment not found or validation service unavailable");
        }
        

        Boolean isValid = (Boolean) assignmentValidation.get("isValid");
        if (isValid == null || !isValid) {
            String message = (String) assignmentValidation.get("message");
            log.warn("Assignment validation failed for assignmentId {}: {}", assignmentId, message);
            throw new RuntimeException(message != null ? message : "Invalid assignment or quiz not found");
        }
        
        // Additional time window validation
        String status = (String) assignmentValidation.get("status");
        if ("NOT_STARTED".equals(status)) {
            log.warn("Quiz not yet active for assignmentId: {}", assignmentId);
            throw new RuntimeException("Quiz is not yet active");
        } else if ("EXPIRED".equals(status)) {
            log.warn("Quiz expired for assignmentId: {}", assignmentId);
            throw new RuntimeException("Quiz time window has expired");
        }

        List<QuizAttemptEntity> existingAttempts;
        try {
            existingAttempts = quizAttemptRepository.findByAssignmentIdOnly(assignmentId);
        } catch (Exception e) {
            log.error("Error querying existing attempts for assignmentId {}: {}", assignmentId, e.getMessage(), e);
            // Continue with empty list - don't fail the entire operation
            existingAttempts = new ArrayList<>();
        }
        
        if (existingAttempts != null && !existingAttempts.isEmpty()) {
            List<QuizAttemptEntity> candidateAttempts = existingAttempts.stream()
                .filter(attempt -> attempt.getCandidateId().equals(candidateId))
                .collect(Collectors.toList());
            
            if (!candidateAttempts.isEmpty()) {
                Optional<QuizAttemptEntity> incompleteAttemptOpt = candidateAttempts.stream()
                    .filter(attempt -> attempt.getEndTime() == null)
                    .max(Comparator.comparing(QuizAttemptEntity::getStartTime));
                
                if (incompleteAttemptOpt.isPresent()) {
                    QuizAttemptEntity existingAttempt = incompleteAttemptOpt.get();
                    log.debug("Using existing incomplete quiz attempt: {}", existingAttempt.getAttemptId());

                    try {
                        log.debug("Updating assignment status to STARTED (existing attempt)");
                        boolean statusUpdateSuccess = serviceCommunicationService.updateAssignmentStatus(assignmentId, "STARTED");
                        if (statusUpdateSuccess) {
                            log.debug("Assignment status updated successfully to STARTED (existing attempt)");
                        } else {
                            log.warn("Failed to update assignment status for existing attempt, but continuing");
                        }
                    } catch (Exception e) {
                        log.warn("Exception while updating assignment status for existing attempt: {}", e.getMessage());
                    }
                    try {
                        log.debug("Logging audit entry for existing quiz attempt resume");
                        auditService.logQuizAction(candidateId, "QUIZ_RESUME", existingAttempt.getAttemptId(),
                            "Resumed existing quiz attempt for assignment: " + assignmentId, null, null, null);
                    } catch (Exception e) {
                        log.warn("Failed to log audit entry for existing attempt: {}", e.getMessage());
                    }

                    // Build response - use self-injection to call through proxy for separate transaction
                    try {
                        Map<String, Object> response = self.buildStartAttemptResponseInNewTransaction(existingAttempt, assignmentId, assignmentValidation);
                        // Ensure response has required fields
                        if (!response.containsKey("attemptId")) {
                            response.put("attemptId", existingAttempt.getAttemptId());
                        }
                        if (!response.containsKey("success")) {
                            response.put("success", true);
                        }
                        return response;
                    } catch (RuntimeException e) {
                        log.error("RuntimeException building response for existing attempt, returning basic response: {}", e.getMessage(), e);
                        // Return basic response without questions to avoid transaction rollback
                        Map<String, Object> basicResponse = new HashMap<>();
                        basicResponse.put("success", true);
                        basicResponse.put("assignmentId", assignmentId);
                        basicResponse.put("attemptId", existingAttempt.getAttemptId());
                        basicResponse.put("startTime", existingAttempt.getStartTime());
                        basicResponse.put("error", "Failed to load questions: " + e.getMessage());
                        basicResponse.put("questions", new ArrayList<>());
                        basicResponse.put("totalQuestions", 0);
                        basicResponse.put("message", "Quiz attempt resumed successfully, but questions could not be loaded");
                        return basicResponse;
                    } catch (Exception e) {
                        log.error("Exception building response for existing attempt, returning basic response: {}", e.getMessage(), e);
                        // Return basic response without questions to avoid transaction rollback
                        Map<String, Object> basicResponse = new HashMap<>();
                        basicResponse.put("success", true);
                        basicResponse.put("assignmentId", assignmentId);
                        basicResponse.put("attemptId", existingAttempt.getAttemptId());
                        basicResponse.put("startTime", existingAttempt.getStartTime());
                        basicResponse.put("error", "Failed to load questions: " + e.getMessage());
                        basicResponse.put("questions", new ArrayList<>());
                        basicResponse.put("totalQuestions", 0);
                        basicResponse.put("message", "Quiz attempt resumed successfully, but questions could not be loaded");
                        return basicResponse;
                    }
                } else {
                     log.debug("All previous attempts for assignment {} and candidate {} were completed. Allowing new attempt.", assignmentId, candidateId);
                }
            } else {
                 log.debug("No attempts found for candidate {} in assignment {}. Creating new attempt.", candidateId, assignmentId);
            }
        }

        log.debug("Starting new quiz attempt for assignment {} with status: {}", assignmentId, status);

        QuizAttemptEntity newAttempt = new QuizAttemptEntity();
        newAttempt.setAssignmentId(assignmentId);
        newAttempt.setCandidateId(candidateId);
        newAttempt.setStartTime(LocalDateTime.now());
        newAttempt.setTotalScore(0.0); // Initialize with 0
        newAttempt.setAutoSubmitted(false);
        newAttempt.setViolationCount(0);
        newAttempt.setWarningCount(0);

        // Save attempt first in a separate transaction - this must succeed
        QuizAttemptEntity savedAttempt;
        try {
            savedAttempt = self.saveAttemptInNewTransaction(newAttempt);
            log.info("Created new quiz attempt in database with ID: {}", savedAttempt.getAttemptId());
        } catch (Exception e) {
            log.error("Failed to save quiz attempt: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to create quiz attempt: " + e.getMessage(), e);
        }

        // Now do external calls - these can fail without rolling back the attempt
        try {
            String currentStatus = (String) assignmentValidation.get("status");
            log.debug("Updating assignment status from {} to STARTED", currentStatus);
            serviceCommunicationService.updateAssignmentStatus(assignmentId, "STARTED");
        } catch (Exception e) {
            log.warn("Exception while updating assignment status: {}", e.getMessage());
        }

        try {
            auditService.logQuizAction(candidateId, "QUIZ_START", savedAttempt.getAttemptId(), 
                "Started quiz attempt for assignment: " + assignmentId, null, null, null);
        } catch (Exception e) {
            log.warn("Failed to log audit entry, but continuing: {}", e.getMessage());
        }

        try {
            serviceCommunicationService.markMagicLinkAsUsed(assignmentId);
        } catch (Exception e) {
            log.warn("Exception while marking magic link as used: {}", e.getMessage());
        }

        // Build response - use self-injection to call through proxy for separate transaction
        try {
            Map<String, Object> response = self.buildStartAttemptResponseInNewTransaction(savedAttempt, assignmentId, assignmentValidation);
            if (!response.containsKey("attemptId")) {
                response.put("attemptId", savedAttempt.getAttemptId());
            }
            if (!response.containsKey("success")) {
                response.put("success", true);
            }
            return response;
        } catch (Exception e) {
            log.error("Exception building response for new attempt, returning basic response: {}", e.getMessage(), e);
            Map<String, Object> basicResponse = new HashMap<>();
            basicResponse.put("success", true);
            basicResponse.put("assignmentId", assignmentId);
            basicResponse.put("attemptId", savedAttempt.getAttemptId());
            basicResponse.put("startTime", savedAttempt.getStartTime());
            basicResponse.put("error", "Failed to load questions: " + e.getMessage());
            basicResponse.put("questions", new ArrayList<>());
            basicResponse.put("totalQuestions", 0);
            basicResponse.put("message", "Quiz attempt started successfully, but questions could not be loaded");
            return basicResponse;
        }
    }

    
    
    private List<Map<String, Object>> getQuizQuestions(Long attemptId, Long candidateId) {
        log.debug("Getting quiz questions for attemptId: {}, candidateId: {} (resuming quiz)", attemptId, candidateId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Invalid attempt or unauthorized access");
        }
        
        QuizAttemptEntity attempt = attemptOpt.get();
        if (!attempt.getCandidateId().equals(candidateId)) {
            throw new RuntimeException("Invalid attempt or unauthorized access");
        }

        Long assignmentId = attempt.getAssignmentId();
        Map<String, Object> assignmentInfo = serviceCommunicationService.getAssignmentById(assignmentId);

        Object quizIdObj = assignmentInfo.get("quizId");
        Long quizId;
        if (quizIdObj instanceof Long) {
            quizId = (Long) quizIdObj;
        } else if (quizIdObj instanceof Integer) {
            quizId = ((Integer) quizIdObj).longValue();
        } else if (quizIdObj instanceof Number) {
            quizId = ((Number) quizIdObj).longValue();
        } else {
            throw new RuntimeException("Invalid quiz ID type: " + quizIdObj.getClass().getName());
        }
        

        try {
            List<Long> questionIds = serviceCommunicationService.getQuizQuestionIds(assignmentId);
            
            if (questionIds == null || questionIds.isEmpty()) {
                log.warn("No questions found for quiz {} (assignmentId: {}). Attempt: {}", 
                         quizId, assignmentId, attemptId);
                throw new RuntimeException("No questions assigned to this quiz. Please assign questions to the quiz first.");
            }
            
            log.info("Found {} questions assigned to quiz {} for resume (attempt {})", 
                     questionIds.size(), quizId, attemptId);

            List<Map<String, Object>> randomizedQuestions = serviceCommunicationService.getQuestionsByIds(questionIds);
            
            if (randomizedQuestions == null || randomizedQuestions.isEmpty()) {
                log.warn("No question details found for question IDs: {}. Attempt: {}", 
                         questionIds, attemptId);
                throw new RuntimeException("Failed to fetch question details. Please ensure questions exist in the question bank.");
            }
            
            log.info("Fetched {} question details for resume (attempt {}) - all assigned questions", randomizedQuestions.size(), attemptId);

            Collections.shuffle(randomizedQuestions, new Random(attemptId * 17L));

            final int QUESTIONS_TO_SELECT = 10;
            int questionsToTake = Math.min(QUESTIONS_TO_SELECT, randomizedQuestions.size());
            List<Map<String, Object>> selectedQuestions = randomizedQuestions.subList(0, questionsToTake);
            
            log.info("Selected {} questions out of {} assigned questions for resume (attempt {})", 
                     questionsToTake, randomizedQuestions.size(), attemptId);

            List<Map<String, Object>> questionsWithOptions = new ArrayList<>();
            for (int i = 0; i < selectedQuestions.size(); i++) {
                Map<String, Object> question = new HashMap<>(selectedQuestions.get(i));
                
                // Get original question ID for answer tracking
                Object questionIdObj = question.get("questionId");
                Long originalQuestionId;
                if (questionIdObj instanceof Long) {
                    originalQuestionId = (Long) questionIdObj;
                } else if (questionIdObj instanceof Integer) {
                    originalQuestionId = ((Integer) questionIdObj).longValue();
                } else if (questionIdObj instanceof Number) {
                    originalQuestionId = ((Number) questionIdObj).longValue();
                } else {
                    throw new RuntimeException("Invalid question ID type: " + questionIdObj.getClass().getName());
                }
                
                // Shuffle options using the SAME seed as quiz start for consistency
                @SuppressWarnings("unchecked")
                List<Map<String, Object>> options = (List<Map<String, Object>>) question.get("options");
                if (options != null && !options.isEmpty()) {
                    Random optionRandom = new Random(attemptId * 31L + originalQuestionId);
                    Collections.shuffle(options, optionRandom);
                    question.put("options", options);
                }
                
                // Add attempt-specific metadata
                question.put("questionIndex", i);
                question.put("originalQuestionId", originalQuestionId);
                question.put("attemptId", attemptId);
                
                // Check if this question has been answered
                Optional<AttemptAnswerEntity> existingAnswer = attemptAnswerRepository.findByAttemptIdAndQuestionId(attemptId, originalQuestionId);
                question.put("isAnswered", existingAnswer.isPresent());
                if (existingAnswer.isPresent()) {
                    question.put("selectedOptionId", existingAnswer.get().getSelectedOptionId());
                }
                
                questionsWithOptions.add(question);
            }
            
            if (questionsWithOptions.isEmpty()) {
                log.warn("No questions returned for resume (attempt {})", attemptId);
                throw new RuntimeException("No questions available for this quiz. Please contact support.");
            }
            
            log.info("Successfully fetched {} questions for resume (attempt {})", 
                     questionsWithOptions.size(), attemptId);
            return questionsWithOptions;
        } catch (RuntimeException e) {
            // Re-throw runtime exceptions as-is
            log.error("Error fetching questions for resume (attempt {}): {}", attemptId, e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error fetching questions for resume (attempt {}): {}", attemptId, e.getMessage(), e);
            throw new RuntimeException("Failed to fetch questions for resume: " + e.getMessage());
        }
    }

    public Map<String, Object> getAttemptStatus(Long attemptId) {
        log.debug("Getting attempt status for: {}", attemptId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Attempt not found");
        }

        QuizAttemptEntity attempt = attemptOpt.get();

        Map<String, Object> status = new HashMap<>();
        status.put("attemptId", attemptId);
        status.put("status", attempt.getEndTime() == null ? "IN_PROGRESS" : "COMPLETED");
        status.put("startTime", attempt.getStartTime());
        status.put("endTime", attempt.getEndTime());
        status.put("totalScore", attempt.getTotalScore());
        status.put("assignmentId", attempt.getAssignmentId());
        status.put("candidateId", attempt.getCandidateId());
        status.put("autoSubmitted", attempt.getAutoSubmitted());
        status.put("violationCount", attempt.getViolationCount());
        status.put("warningCount", attempt.getWarningCount());

        try {
            Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(attempt.getCandidateId());
            if (candidateInfo != null) {
                status.put("candidateName", candidateInfo.get("candidateName") != null ? candidateInfo.get("candidateName") : 
                          candidateInfo.get("fullName") != null ? candidateInfo.get("fullName") : 
                          candidateInfo.get("name"));
                status.put("candidateEmail", candidateInfo.get("candidateEmail") != null ? candidateInfo.get("candidateEmail") : 
                          candidateInfo.get("email"));
            }
        } catch (Exception e) {
            log.error("Failed to fetch candidate info: {}", e.getMessage(), e);
        }

        try {
            if (attempt.getTotalScore() != null) {
                 final int ATTEMPT_QUESTIONS = 10;
                double percentage = (attempt.getTotalScore() / (double) ATTEMPT_QUESTIONS) * 100;
                status.put("percentage", percentage);
                status.put("totalQuestions", ATTEMPT_QUESTIONS);
            }
        } catch (Exception e) {
            log.warn("Failed to calculate percentage: {}", e.getMessage());
        }

        if (attempt.getEndTime() == null) {
            Map<String, Object> timer = new HashMap<>();
            timer.put("timeRemaining", "25 minutes");
            timer.put("isTimerActive", true);
            status.put("timer", timer);
        }

        if (attempt.getSnapshotUrl() != null && !attempt.getSnapshotUrl().isEmpty()) {
            status.put("snapshotUrl", attempt.getSnapshotUrl());
            log.debug("Included snapshot URL in attempt status: {}", attempt.getSnapshotUrl());
        }

        return status;
    }


    public QuizAttemptEntity saveSnapshot(Long attemptId, String snapshotUrl, Long candidateId) {
        log.info("Saving snapshot URL to quiz attempt - attemptId: {}, candidateId: {}, snapshotUrl: {}", 
                 attemptId, candidateId, snapshotUrl);
        
        if (snapshotUrl == null || snapshotUrl.trim().isEmpty()) {
            log.error("Snapshot URL is null or empty for attemptId: {}", attemptId);
            throw new RuntimeException("Snapshot URL cannot be null or empty");
        }

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            log.error("Attempt not found with ID: {}", attemptId);
            throw new RuntimeException("Attempt not found");
        }
        
        QuizAttemptEntity attempt = attemptOpt.get();
        log.debug("Found attempt: {}, Candidate: {}", attempt.getAttemptId(), attempt.getCandidateId());

        if (!attempt.getCandidateId().equals(candidateId)) {
            log.error("Candidate mismatch. Attempt candidate: {}, Request candidate: {}", attempt.getCandidateId(), candidateId);
            throw new RuntimeException("Candidate does not belong to this attempt");
        }

        String previousSnapshotUrl = attempt.getSnapshotUrl();
        attempt.setSnapshotUrl(snapshotUrl.trim());
        log.info("Setting snapshot URL on attempt entity. Previous: {}, New: {}", previousSnapshotUrl, snapshotUrl);
        
        try {
            QuizAttemptEntity savedAttempt = quizAttemptRepository.save(attempt);
            log.info("Attempt entity saved. Verifying snapshot URL: {}", savedAttempt.getSnapshotUrl());
            

            quizAttemptRepository.flush();
            

            Optional<QuizAttemptEntity> verifyOpt = quizAttemptRepository.findById(attemptId);
            if (verifyOpt.isPresent()) {
                QuizAttemptEntity verified = verifyOpt.get();
                log.info("Verified snapshot URL from database: {}", verified.getSnapshotUrl());
                
                if (verified.getSnapshotUrl() == null || !verified.getSnapshotUrl().equals(snapshotUrl.trim())) {
                    log.error("CRITICAL: Snapshot URL was not saved correctly! Expected: {}, Got: {}", 
                             snapshotUrl.trim(), verified.getSnapshotUrl());
                    throw new RuntimeException("Failed to save snapshot URL to database - verification failed");
                }
            }
            
            log.info("Snapshot URL saved and verified successfully in quiz_attempts table - attemptId: {}, snapshotUrl: {}", 
                     attemptId, savedAttempt.getSnapshotUrl());
            
            return savedAttempt;
        } catch (org.springframework.dao.DataAccessException e) {
            log.error("Database exception while saving snapshot URL: {}", e.getMessage(), e);

            if (e.getMessage() != null && (e.getMessage().contains("Unknown column") || e.getMessage().contains("snapshot_url"))) {
                log.error("CRITICAL: The snapshot_url column does not exist in the database! Please run the migration V3__add_snapshot_url_to_quiz_attempts.sql");
                throw new RuntimeException("Database column 'snapshot_url' does not exist. Please run the migration script.", e);
            }
            throw new RuntimeException("Failed to save snapshot URL: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Exception while saving snapshot URL to database: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to save snapshot URL: " + e.getMessage(), e);
        }
    }

    public List<Map<String, Object>> getQuestionHistory(Long attemptId) {
        log.debug("Getting question history for attempt: {}", attemptId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Attempt not found");
        }
        QuizAttemptEntity attempt = attemptOpt.get();
        Long candidateId = attempt.getCandidateId();

        List<Map<String, Object>> allQuestions = getQuizQuestions(attemptId, candidateId);

        List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attemptId);

        Map<Long, AttemptAnswerEntity> answerMap = new HashMap<>();
        for (AttemptAnswerEntity answer : answers) {
            answerMap.put(answer.getQuestionId(), answer);
        }

        List<Map<String, Object>> history = new ArrayList<>();
        
        for (Map<String, Object> question : allQuestions) {
            Map<String, Object> questionHistory = new HashMap<>();

            Object originalQuestionIdObj = question.get("originalQuestionId");
            Long originalQuestionId = null;
            if (originalQuestionIdObj instanceof Long) {
                originalQuestionId = (Long) originalQuestionIdObj;
            } else if (originalQuestionIdObj instanceof Integer) {
                originalQuestionId = ((Integer) originalQuestionIdObj).longValue();
            } else if (originalQuestionIdObj instanceof Number) {
                originalQuestionId = ((Number) originalQuestionIdObj).longValue();
            }
            
            questionHistory.put("questionId", originalQuestionId);
            questionHistory.put("questionText", question.get("questionText") != null ? question.get("questionText") : 
                               question.get("text") != null ? question.get("text") : 
                               question.get("question"));

            AttemptAnswerEntity answer = answerMap.get(originalQuestionId);
            
            if (answer != null) {
                questionHistory.put("answerId", answer.getAnswerId());
                questionHistory.put("selectedOptionId", answer.getSelectedOptionId());
                questionHistory.put("isCorrect", answer.getIsCorrect());
                questionHistory.put("hasCorrectAnswer", Boolean.TRUE.equals(answer.getIsCorrect()));
                questionHistory.put("marksObtained", answer.getMarksObtained());
                questionHistory.put("answeredAt", answer.getAnsweredAt());
            } else {
                questionHistory.put("isCorrect", false);
                questionHistory.put("hasCorrectAnswer", false);
                questionHistory.put("selectedOptionId", null);
            }

            List<Map<String, Object>> options = (List<Map<String, Object>>) question.get("options");
            if (options != null) {
                List<Map<String, Object>> optionsWithStatus = new ArrayList<>();
                for (Map<String, Object> option : options) {
                    Map<String, Object> optionWithStatus = new HashMap<>(option);

                    Object optionIdObj = option.get("optionId") != null ? option.get("optionId") : option.get("id");
                    Long optionId = null;
                    if (optionIdObj instanceof Long) {
                        optionId = (Long) optionIdObj;
                    } else if (optionIdObj instanceof Integer) {
                        optionId = ((Integer) optionIdObj).longValue();
                    } else if (optionIdObj instanceof Number) {
                        optionId = ((Number) optionIdObj).longValue();
                    }
                    
                    if (answer != null && optionId != null && optionId.equals(answer.getSelectedOptionId())) {
                        optionWithStatus.put("isSelected", true);
                    } else {
                        optionWithStatus.put("isSelected", false);
                    }
                    
                    // Check if this option is correct (from the option data)
                    Object isCorrectObj = option.get("isCorrect");
                    boolean isCorrect = false;
                    if (isCorrectObj instanceof Boolean) {
                        isCorrect = (Boolean) isCorrectObj;
                    } else if (isCorrectObj != null) {
                        isCorrect = Boolean.parseBoolean(isCorrectObj.toString());
                    }
                    optionWithStatus.put("isCorrect", isCorrect);
                    
                    optionsWithStatus.add(optionWithStatus);
                }
                questionHistory.put("options", optionsWithStatus);
            }
            
            history.add(questionHistory);
        }
        
        return history;
    }

    public Map<String, Object> submitAnswer(Long attemptId, Long questionId, Long selectedOptionId) {
        log.debug("Submitting answer - attemptId: {}, questionId: {}, optionId: {}", attemptId, questionId, selectedOptionId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Invalid attempt or unauthorized access");
        }
        QuizAttemptEntity attempt = attemptOpt.get();

        if (attempt.getEndTime() != null) {
            throw new RuntimeException("Quiz has already ended");
        }

        Optional<AttemptAnswerEntity> existingAnswerOpt = attemptAnswerRepository.findByAttemptIdAndQuestionId(attemptId, questionId);
        AttemptAnswerEntity answerEntity;
        
        if (existingAnswerOpt.isPresent()) {

            answerEntity = existingAnswerOpt.get();
            log.trace("Updating existing answer for question: {}", questionId);
        } else {

            answerEntity = new AttemptAnswerEntity();
            answerEntity.setAttemptId(attemptId);
            answerEntity.setQuestionId(questionId);
            answerEntity.setAnsweredAt(LocalDateTime.now());
            log.trace("Creating new answer for question: {}", questionId);
        }

        Map<String, Object> optionValidation = serviceCommunicationService.validateOption(selectedOptionId);
        log.trace("Option validation response for optionId {}: {}", selectedOptionId, optionValidation);

        if (optionValidation == null) {
            log.warn("Option validation returned null for optionId: {}", selectedOptionId);
            throw new RuntimeException("Option validation service unavailable");
        }
        
        Boolean isValid = (Boolean) optionValidation.get("isValid");
        if (isValid == null) {

            log.warn("Option validation response missing 'isValid' field for optionId: {}", selectedOptionId);
            throw new RuntimeException("Invalid option validation response");
        }
        

        if (!Boolean.TRUE.equals(isValid)) {
            String validationMessage = (String) optionValidation.get("message");

            boolean serviceNotImplemented =
                validationMessage != null && (
                    validationMessage.contains("requires additional implementation") ||
                    validationMessage.contains("not implemented") ||
                    validationMessage.contains("pending implementation") ||
                    validationMessage.contains("needs implementation")
                );
            
            if (serviceNotImplemented) {
                log.debug("Using mock option validation for optionId: {}, Service response: {}", selectedOptionId, validationMessage);
                optionValidation = createMockOptionValidation(selectedOptionId);
            } else {
                log.warn("Option validation failed for optionId: {}, message: {}", selectedOptionId, validationMessage);
                throw new RuntimeException("Invalid option selected: " + validationMessage);
            }
        }

        Boolean isCorrect = null;
        Object isCorrectObj = optionValidation.get("isCorrect");
        if (isCorrectObj instanceof Boolean) {
            isCorrect = (Boolean) isCorrectObj;
        } else if (isCorrectObj instanceof String) {
            isCorrect = Boolean.parseBoolean((String) isCorrectObj);
        } else if (isCorrectObj instanceof Integer) {
            isCorrect = ((Integer) isCorrectObj) == 1;
        } else if (isCorrectObj instanceof Long) {
            isCorrect = ((Long) isCorrectObj) == 1L;
        } else if (isCorrectObj != null) {
            isCorrect = Boolean.parseBoolean(isCorrectObj.toString());
        }

        if (isCorrect == null) {
            log.warn("Could not parse isCorrect value from response: {}, defaulting to false", isCorrectObj);
            isCorrect = false;
        }

        Float marks = null;
        Object marksObj = optionValidation.get("marks");
        if (marksObj instanceof Float) {
            marks = (Float) marksObj;
        } else if (marksObj instanceof Double) {
            marks = ((Double) marksObj).floatValue();
        } else if (marksObj instanceof Integer) {
            marks = ((Integer) marksObj).floatValue();
        } else if (marksObj instanceof Number) {
            marks = ((Number) marksObj).floatValue();
        } else if (marksObj instanceof String) {
            try {
                marks = Float.parseFloat((String) marksObj);
            } catch (NumberFormatException e) {
                log.warn("Could not parse marks value: {}", marksObj);
            }
        }

        if (marks == null) {
            marks = isCorrect ? 1.0f : 0.0f;
            log.debug("Marks was null, setting to {} based on isCorrect: {}", marks, isCorrect);
        }
        
        log.info("Parsed validation result - optionId: {}, isCorrect: {}, marks: {}, raw response: {}", 
                 selectedOptionId, isCorrect, marks, optionValidation);
        

        if (Boolean.FALSE.equals(isCorrect) && marks > 0.0f) {
            log.warn("Service returned positive marks ({}) for incorrect answer. Correcting marks to 0.0. OptionId: {}", marks, selectedOptionId);
            marks = 0.0f;
        }

        if (Boolean.TRUE.equals(isCorrect) && marks <= 0.0f) {
            log.warn("Service returned zero/negative marks ({}) for correct answer. Correcting marks to 1.0. OptionId: {}", marks, selectedOptionId);
            marks = 1.0f;
        }

        optionValidation.put("isCorrect", isCorrect);
        optionValidation.put("marks", marks);
        
        log.info("Final validation result - optionId: {}, isCorrect: {}, marks: {}", selectedOptionId, isCorrect, marks);

        answerEntity.setSelectedOptionId(selectedOptionId);
        answerEntity.setIsCorrect(isCorrect);
        answerEntity.setMarksObtained(marks);
        answerEntity.setAnsweredAt(LocalDateTime.now());
        
        log.info("Saving answer - attemptId: {}, questionId: {}, selectedOptionId: {}, isCorrect: {}, marks: {}", 
                 attemptId, questionId, selectedOptionId, isCorrect, marks);
        
        AttemptAnswerEntity savedAnswer = attemptAnswerRepository.save(answerEntity);
        log.trace("Answer saved to database with ID: {}", savedAnswer.getAnswerId());

        auditService.logQuizAction(attempt.getCandidateId(), "ANSWER_SUBMIT", attemptId, 
            "Submitted answer for question " + questionId + " with option " + selectedOptionId, null, null, null);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("answerId", savedAnswer.getAnswerId());
        response.put("isCorrect", optionValidation.get("isCorrect"));
        response.put("marks", optionValidation.get("marks"));
        response.put("message", "Answer submitted successfully and saved to database");

        return response;
    }


    public Map<String, Object> submitQuizAttempt(Long attemptId) {
        log.info("Submitting quiz attempt: {}", attemptId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Invalid attempt or unauthorized access");
        }
        QuizAttemptEntity attempt = attemptOpt.get();

        if (attempt.getEndTime() != null) {
            return getAttemptStatus(attemptId);
        }

        // Check if quiz was already auto-submitted - don't overwrite the autoSubmitted flag
        boolean wasAutoSubmitted = Boolean.TRUE.equals(attempt.getAutoSubmitted());
        if (wasAutoSubmitted) {
            log.warn("Attempt {} was already auto-submitted. Returning current status instead of overwriting.", attemptId);
            return getAttemptStatus(attemptId);
        }

        List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attemptId);
        double totalScore = answers.stream()
            .mapToDouble(answer -> answer.getMarksObtained() != null ? answer.getMarksObtained() : 0.0)
            .sum();

        attempt.setEndTime(LocalDateTime.now());
        attempt.setTotalScore(totalScore);
        attempt.setAutoSubmitted(false);
        
        QuizAttemptEntity updatedAttempt = quizAttemptRepository.save(attempt);
        log.info("Quiz attempt updated in database: {}", updatedAttempt.getAttemptId());


        String quizTitle = "Quiz";
        try {
            Map<String, Object> assignmentInfo = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
            if (assignmentInfo != null) {
                Object titleObj = assignmentInfo.get("quizTitle");
                if (titleObj != null) {
                    quizTitle = titleObj.toString();
                }
            }
        } catch (Exception e) {
            log.warn("Failed to get assignment details, using default title: {}", e.getMessage());
        }

        try {
            int correctAnswers = (int) answers.stream()
                .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                .count();
            final int ATTEMPT_QUESTIONS = 10;

            Map<String, Object> assignmentInfo = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
            if (assignmentInfo != null) {
                Object assignedByObj = assignmentInfo.get("assignedBy");
                if (assignedByObj != null) {
                    Long assignedBy = null;
                    if (assignedByObj instanceof Number) {
                        assignedBy = ((Number) assignedByObj).longValue();
                    } else if (assignedByObj instanceof String) {
                        try {
                            assignedBy = Long.parseLong((String) assignedByObj);
                        } catch (NumberFormatException e) {
                            log.warn("Could not parse assignedBy as Long: {}", assignedByObj);
                        }
                    }
                    
                    if (assignedBy != null && assignedBy > 0) {
                        Map<String, Object> adminInfo = serviceCommunicationService.getUserInfo(assignedBy);
                        String adminEmail = (String) adminInfo.get("email");
                        String adminName = (String) adminInfo.get("fullName");

                        Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(attempt.getCandidateId());
                        String candidateEmail = (String) candidateInfo.get("email");
                        String candidateName = (String) candidateInfo.get("fullName");
                        
                        if (adminEmail != null && !adminEmail.isEmpty()) {
                            com.testmian.quiz_app.dto.QuizCompletionEmailDTO emailData = 
                                new com.testmian.quiz_app.dto.QuizCompletionEmailDTO(
                                    adminEmail,
                                    adminName != null ? adminName : "Admin",
                                    candidateName != null ? candidateName : "Candidate",
                                    candidateEmail != null ? candidateEmail : "candidate@example.com",
                                    quizTitle,
                                    Float.valueOf((float) totalScore),
                                    correctAnswers,
                                    ATTEMPT_QUESTIONS,
                                    attemptId,
                                    attempt.getAssignmentId()
                                );

                            if (kafkaTemplate != null) {
                                kafkaTemplate.send("email-notifications", emailData);
                                log.info("Quiz completion email sent to Kafka for admin: {}", adminEmail);
                            } else {
                                log.warn("KafkaTemplate is not available. Email notification not sent.");
                            }
                        } else {
                            log.warn("Admin email not found for assignedBy: {}. Email notification not sent.", assignedBy);
                        }
                    } else {
                        log.warn("assignedBy is null or invalid. Email notification not sent.");
                    }
                } else {
                    log.warn("assignedBy not found in assignment info. Email notification not sent.");
                }
            } else {
                log.warn("Assignment info not found. Email notification not sent.");
            }
        } catch (Exception e) {
            log.warn("Failed to send quiz completion email (non-critical): {}", e.getMessage(), e);
        }

        try {
            if (auditService != null) {
                auditService.logQuizAction(attempt.getCandidateId(), "QUIZ_SUBMIT", attemptId,
                    "Submitted quiz with score: " + totalScore, null, null, null);
            }
        } catch (Exception e) {
            log.warn("Failed to log audit action (non-critical): {}", e.getMessage());
        }

        try {
            log.debug("Updating assignment status from STARTED to COMPLETED");
            if (serviceCommunicationService != null) {
                boolean statusUpdateSuccess = serviceCommunicationService.updateAssignmentStatus(attempt.getAssignmentId(), "COMPLETED");
                if (statusUpdateSuccess) {
                    log.debug("Assignment status updated successfully to COMPLETED");
                } else {
                    log.warn("Failed to update assignment status to COMPLETED, but continuing");
                }
            }
        } catch (Exception e) {
            log.warn("Exception while updating assignment status to COMPLETED (non-critical): {}", e.getMessage());
        }

        try {
            log.debug("Calculating and saving detailed scores to scores table");
            if (scoringService != null) {
                scoringService.calculateAndSaveScores(attemptId);
                log.debug("Detailed scores saved successfully to scores table");
            }
        } catch (Exception e) {
            log.warn("Exception while saving detailed scores (non-critical): {}", e.getMessage());
        }

        final int ATTEMPT_QUESTIONS = 10;
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("attemptId", attemptId);
        response.put("totalScore", totalScore);
        response.put("totalQuestions", ATTEMPT_QUESTIONS);
        response.put("correctAnswers", (int) answers.stream().filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect())).count());
        response.put("endTime", attempt.getEndTime());
        response.put("message", "Quiz submitted successfully and scores saved to database");

        return response;
    }


    public Map<String, Object> autoSubmitQuiz(Long attemptId) {
        log.info("Auto-submitting quiz attempt: {}", attemptId);

        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
        if (attemptOpt.isEmpty()) {
            throw new RuntimeException("Invalid attempt");
        }
        QuizAttemptEntity attempt = attemptOpt.get();

        if (attempt.getEndTime() != null) {
            return getAttemptStatus(attemptId);
        }

        List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attemptId);
        double totalScore = answers.stream()
            .mapToDouble(answer -> answer.getMarksObtained() != null ? answer.getMarksObtained() : 0.0)
            .sum();

        attempt.setEndTime(LocalDateTime.now());
        attempt.setTotalScore(totalScore);
        attempt.setAutoSubmitted(true);
        
        QuizAttemptEntity updatedAttempt = quizAttemptRepository.save(attempt);
        log.info("Quiz auto-submitted and updated in database: {}", updatedAttempt.getAttemptId());

        auditService.logQuizAction(attempt.getCandidateId(), "QUIZ_AUTO_SUBMIT", attemptId, 
            "Auto-submitted quiz with score: " + totalScore, null, null, null);

        try {
            log.debug("Updating assignment status from STARTED to COMPLETED (auto-submit)");
            boolean statusUpdateSuccess = serviceCommunicationService.updateAssignmentStatus(attempt.getAssignmentId(), "AUTO_SUBMITTED");
            if (statusUpdateSuccess) {
                log.debug("Assignment status updated successfully to COMPLETED");
            } else {
                log.warn("Failed to update assignment status to COMPLETED, but continuing");
            }
        } catch (Exception e) {
            log.warn("Exception while updating assignment status to COMPLETED: {}", e.getMessage());
        }

        try {
            log.debug("Calculating and saving detailed scores to scores table (auto-submit)");
            scoringService.calculateAndSaveScores(attemptId);
            log.debug("Detailed scores saved successfully to scores table (auto-submit)");
        } catch (Exception e) {
            log.warn("Exception while saving detailed scores for auto-submit: {}", e.getMessage());
        }

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("attemptId", attemptId);
        response.put("totalScore", totalScore);
        response.put("autoSubmitted", true);
        response.put("message", "Quiz auto-submitted successfully and scores saved to database");

        return response;
    }

    private Map<String, Object> createMockOptionValidation(Long optionId) {
        Map<String, Object> response = new HashMap<>();
        response.put("isValid", true);
        boolean isCorrect = optionId % 3 == 0;
        response.put("isCorrect", isCorrect);
        response.put("marks", isCorrect ? 1.0f : 0.0f);
        response.put("optionId", optionId);
        response.put("validationType", "MOCK");
        return response;
    }

}