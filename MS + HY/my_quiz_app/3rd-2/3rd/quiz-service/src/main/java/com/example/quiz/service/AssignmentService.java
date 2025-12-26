package com.example.quiz.service;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

import com.example.quiz.dto.QuizAssignmentDTO;
import com.example.quiz.controller.QuizQuestionController;
import com.example.quiz.dto.CandidateInfoDTO;
import com.example.quiz.entity.AssignmentStatus;
import com.example.quiz.entity.Quiz;
import com.example.quiz.entity.QuizAssignment;
import com.example.quiz.entity.QuizQuestion;
import com.example.quiz.entity.MagicLink;
import com.example.quiz.entity.MagicLinkPurpose;
import com.example.quiz.repository.AssignmentStatusRepository;
import com.example.quiz.repository.QuizAssignmentRepository;
import com.example.quiz.repository.QuizRepository;
import com.example.quiz.repository.QuizQuestionRepository;
import com.example.quiz.repository.MagicLinkRepository;
import com.example.quiz.repository.MagicLinkPurposeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.UUID;
import java.util.HashMap;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
public class  AssignmentService {

    private static final Logger log = LoggerFactory.getLogger(AssignmentService .class);

    private final QuizAssignmentRepository assignmentRepository;
    private final QuizRepository quizRepository;
    private final AssignmentStatusRepository statusRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final EmailService emailService;
    private final RestTemplate restTemplate;
    private final MagicLinkRepository magicLinkRepository;
    private final MagicLinkPurposeRepository magicLinkPurposeRepository;
    
    @Value("${app.services.auth-url:http://localhost:8081}")
    private String authServiceUrl;
    
    @Value("${app.frontend.url:http://localhost:5174}")
    private String frontendUrl;

    public AssignmentService(QuizAssignmentRepository assignmentRepository, QuizRepository quizRepository,
                           AssignmentStatusRepository statusRepository, QuizQuestionRepository quizQuestionRepository,
                           EmailService emailService, RestTemplate restTemplate,
                           MagicLinkRepository magicLinkRepository, MagicLinkPurposeRepository magicLinkPurposeRepository) {
        this.assignmentRepository = assignmentRepository;
        this.quizRepository = quizRepository;
        this.statusRepository = statusRepository;
        this.quizQuestionRepository = quizQuestionRepository;
        this.emailService = emailService;
        this.restTemplate = restTemplate;
        this.magicLinkRepository = magicLinkRepository;
        this.magicLinkPurposeRepository = magicLinkPurposeRepository;
    }

    @Transactional
    public QuizAssignmentDTO createAssignment(Integer quizId, Long candidateId, Long assignedBy, 
                                             LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Creating assignment for quiz {} to candidate {} with time window: {} to {}", 
                quizId, candidateId, startTime, endTime);
        
        // Validate time window
        if (startTime == null || endTime == null) {
            throw new IllegalArgumentException("startTime and endTime are required");
        }
        if (endTime.isBefore(startTime) || endTime.isEqual(startTime)) {
            throw new IllegalArgumentException("endTime must be after startTime");
        }
        if (endTime.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("endTime must be in the future");
        }
        
        // Find the quiz - prevent assigning deleted quizzes (but allow inactive quizzes - they will be activated)
        Quiz quiz = quizRepository.findById(quizId)
                .filter(q -> q.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted. Cannot assign deleted quiz."));
        
        // Check if quiz has questions
        List<com.example.quiz.entity.QuizQuestion> quizQuestions = quizQuestionRepository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId.longValue());
        if (quizQuestions.isEmpty()) {
            throw new RuntimeException("Cannot assign quiz. Quiz has no questions.");
        }
        
        // Create assignment
        QuizAssignment assignment = new QuizAssignment();
        assignment.setQuiz(quiz);
        assignment.setCandidateId(candidateId);
        assignment.setAssignedBy(assignedBy);
        assignment.setStartTime(startTime);
        assignment.setEndTime(endTime);
        
        QuizAssignment savedAssignment = assignmentRepository.save(assignment);
        
        // Activate quiz if it's currently inactive (quiz must be active once assigned)
        if (!Boolean.TRUE.equals(quiz.getIsActive())) {
            quiz.setIsActive(Boolean.TRUE);
            quizRepository.save(quiz);
            log.info("Quiz {} activated automatically upon first assignment", quizId);
        }
        
        // Generate magic link via auth service and send assignment email
        sendAssignmentEmail(savedAssignment, candidateId);
        
        return toDTO(savedAssignment);
    }
    
    // Overloaded method for backward compatibility (defaults to 7 days from now)
    @Transactional
    public QuizAssignmentDTO createAssignment(Integer quizId, Long candidateId, Long assignedBy) {
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(7);
        return createAssignment(quizId, candidateId, assignedBy, startTime, endTime);
    }

    /**
     * NEW METHOD: Create assignment by email only - creates candidate during assignment process
     * Derives full name from email address (uses the part before @ as name)
     * This implements the requested change where candidate is created when assigned to quiz
     */
    @Transactional
    public QuizAssignmentDTO createAssignmentByEmail(Integer quizId, String candidateEmail, Long assignedBy,
                                                     LocalDateTime startTime, LocalDateTime endTime) {
        log.info("Creating assignment for quiz {} to candidate with email: {} with time window: {} to {}", 
                quizId, candidateEmail, startTime, endTime);
        
        // Validate time window
        if (startTime == null || endTime == null) {
            throw new IllegalArgumentException("startTime and endTime are required");
        }
        if (endTime.isBefore(startTime) || endTime.isEqual(startTime)) {
            throw new IllegalArgumentException("endTime must be after startTime");
        }
        if (endTime.isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("endTime must be in the future");
        }
        
        // Find the quiz - prevent assigning deleted quizzes (but allow inactive quizzes - they will be activated)
        Quiz quiz = quizRepository.findById(quizId)
                .filter(q -> q.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted. Cannot assign deleted quiz."));
        
        // Check if quiz has questions
        List<QuizQuestion> quizQuestions = quizQuestionRepository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId.longValue());
        if (quizQuestions.isEmpty()) {
            throw new RuntimeException("Cannot assign quiz. Quiz has no questions.");
        }
        
        // Check if any questions are archived
        List<Integer> archivedQuestionIds = getArchivedQuestionIds(quizId);
        if (!archivedQuestionIds.isEmpty()) {
            throw new RuntimeException("Cannot assign quiz. One or more questions have been archived. Please replace them before assigning.");
        }
        
        // Derive full name from email (use the part before @ as the name)
        String candidateFullName = deriveNameFromEmail(candidateEmail);
        log.info("Derived candidate name '{}' from email: {}", candidateFullName, candidateEmail);
        
        // Create candidate in authentication service
        Long candidateId = createCandidateInAuthService(candidateEmail, candidateFullName, assignedBy);
        log.info("Created candidate with ID: {} for email: {}", candidateId, candidateEmail);
        
        // Create assignment with the newly created candidate
        QuizAssignment assignment = new QuizAssignment();
        assignment.setQuiz(quiz);
        assignment.setCandidateId(candidateId);
        assignment.setAssignedBy(assignedBy);
        assignment.setStartTime(startTime);
        assignment.setEndTime(endTime);
        
        QuizAssignment savedAssignment = assignmentRepository.save(assignment);
        
        // Activate quiz if it's currently inactive (quiz must be active once assigned)
        if (!Boolean.TRUE.equals(quiz.getIsActive())) {
            quiz.setIsActive(Boolean.TRUE);
            quizRepository.save(quiz);
            log.info("Quiz {} activated automatically upon first assignment via email", quizId);
        }
        
        // Generate magic link via auth service and send assignment email
        // Use the email we already have instead of fetching from auth service
        sendAssignmentEmail(savedAssignment, candidateId, candidateEmail, candidateFullName);
        
        return toDTO(savedAssignment);
    }
    
    // Overloaded method for backward compatibility (defaults to 7 days from now)
    @Transactional
    public QuizAssignmentDTO createAssignmentByEmail(Integer quizId, String candidateEmail, Long assignedBy) {
        LocalDateTime startTime = LocalDateTime.now();
        LocalDateTime endTime = startTime.plusDays(7);
        return createAssignmentByEmail(quizId, candidateEmail, assignedBy, startTime, endTime);
    }

    public List<QuizAssignmentDTO> getAssignmentsByQuizId(Integer quizId) {
        List<QuizAssignment> assignments = assignmentRepository.findAllActiveByQuizId(quizId.longValue());
        return assignments.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<QuizAssignmentDTO> getAssignmentsByCandidateId(Long candidateId) {
        List<QuizAssignment> assignments = assignmentRepository.findAllActiveByCandidateId(candidateId);
        return assignments.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // Get assignment by ID - allows fetching even if quiz is deleted (for attempts)
    public QuizAssignmentDTO getAssignmentById(Long assignmentId) {
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        // Allow fetching assignment even if quiz is deleted (for attempts)
        // The quiz might be soft-deleted but assignment should still work
        // This ensures candidates can still attempt assigned quizzes even if admin deleted the quiz
        return toDTO(assignment);
    }


    @Transactional
    public QuizAssignmentDTO updateAssignment(Long assignmentId, LocalDateTime startTime, LocalDateTime endTime, Long updatedBy) {
        log.info("Updating assignment {} with time window: {} to {}", assignmentId, startTime, endTime);
        
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        // Check if quiz is deleted - block updating assignments for deleted quizzes
        if (assignment.getQuiz().getDeletedAt() != null) {
            throw new IllegalStateException("Cannot update assignment. The quiz has been deleted.");
        }
        
        // Check if assignment is currently active (within time window)
        LocalDateTime now = LocalDateTime.now();
        boolean isCurrentlyActive = !now.isBefore(assignment.getStartTime()) && !now.isAfter(assignment.getEndTime());
        
        if (isCurrentlyActive) {
            throw new IllegalStateException("Cannot update assignment that is currently active (within time window)");
        }
        
        // Validate new time window
        if (startTime == null || endTime == null) {
            throw new IllegalArgumentException("startTime and endTime are required");
        }
        if (endTime.isBefore(startTime) || endTime.isEqual(startTime)) {
            throw new IllegalArgumentException("endTime must be after startTime");
        }
        
        assignment.setStartTime(startTime);
        assignment.setEndTime(endTime);
        assignment.setUpdatedAt(LocalDateTime.now());
        assignment.setUpdatedBy(updatedBy);
        
        QuizAssignment updatedAssignment = assignmentRepository.save(assignment);
        log.info("Assignment {} updated successfully", assignmentId);
        
        return toDTO(updatedAssignment);
    }

    @Transactional
    public void softDeleteAssignment(Long assignmentId, Long deletedBy) {
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Assignment not found or already deleted"));
        
        Integer quizId = assignment.getQuiz().getQuizId().intValue();
        
        assignment.setDeletedAt(LocalDateTime.now());
        assignment.setDeletedBy(deletedBy);
        assignment.setUpdatedBy(deletedBy);
        assignment.setUpdatedAt(LocalDateTime.now());
        assignmentRepository.save(assignment);
        
        log.info("Assignment {} soft-deleted by user {}", assignmentId, deletedBy);
        
        // Check if quiz has any remaining active assignments
        List<QuizAssignment> remainingAssignments = assignmentRepository.findAllActiveByQuizId(quizId.longValue());
        if (remainingAssignments.isEmpty()) {
            // No active assignments remaining - deactivate the quiz
            Quiz quiz = assignment.getQuiz();
            quiz.setIsActive(Boolean.FALSE);
            quizRepository.save(quiz);
            log.info("Quiz {} deactivated automatically - no active assignments remaining", quizId);
        }
    }

    /**
     * Restore a soft-deleted assignment
     */
    @Transactional
    public QuizAssignmentDTO restoreAssignment(Long assignmentId, Long restoredBy) {
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() != null)
                .orElseThrow(() -> new RuntimeException("Assignment not found or not deleted"));
        
        assignment.setDeletedAt(null);
        assignment.setDeletedBy(null);
        assignment.setUpdatedBy(restoredBy);
        assignment.setUpdatedAt(LocalDateTime.now());
        
        QuizAssignment restoredAssignment = assignmentRepository.save(assignment);
        log.info("Assignment {} restored by user {}", assignmentId, restoredBy);
        
        return toDTO(restoredAssignment);
    }

    /**
     * Get question IDs for an assignment (only for active assignments)
     * This fetches from quiz_questions snapshot table, ensuring stability even if questions are deleted
     */
    public List<Long> getQuestionIdsByAssignment(Long assignmentId) {
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        Long quizId = assignment.getQuiz().getQuizId();
        // Fetch from quiz_questions snapshot - this ensures questions are available even if deleted from question bank
        return quizQuestionRepository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId)
                .stream()
                .map(qq -> qq.getQuestionId())
                .collect(Collectors.toList());
    }
    
    /**
     * Check if quiz has any archived/deleted questions
     * Returns true if any questions in the quiz are archived in the question bank
     */
    public boolean hasArchivedQuestions(Integer quizId) {
        List<Integer> archivedIds = getArchivedQuestionIds(quizId);
        return !archivedIds.isEmpty();
    }
    
    /**
     * Get list of archived question IDs in a quiz
     * Returns list of question IDs that are archived
     */
    public List<Integer> getArchivedQuestionIds(Integer quizId) {
        List<com.example.quiz.entity.QuizQuestion> quizQuestions = 
            quizQuestionRepository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId.longValue());
        
        if (quizQuestions.isEmpty()) {
            return new ArrayList<>();
        }
        
        // Extract question IDs
        List<Integer> questionIds = quizQuestions.stream()
            .map(qq -> qq.getQuestionId().intValue())
            .collect(Collectors.toList());
        
        // Check archived status via question bank service
        try {
            String url = authServiceUrl + "/api/questions/check-archived";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<List<Integer>> request = new HttpEntity<>(questionIds, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<?, ?> statusMap = response.getBody();
                List<Integer> archivedIds = new ArrayList<>();
                
                for (Map.Entry<?, ?> entry : statusMap.entrySet()) {
                    Object key = entry.getKey();
                    Object value = entry.getValue();
                    
                    Integer questionId;
                    if (key instanceof Integer) {
                        questionId = (Integer) key;
                    } else if (key instanceof Number) {
                        questionId = ((Number) key).intValue();
                    } else {
                        questionId = Integer.valueOf(key.toString());
                    }
                    
                    Boolean isDeleted = value instanceof Boolean ? (Boolean) value : Boolean.valueOf(value.toString());
                    if (Boolean.TRUE.equals(isDeleted)) {
                        archivedIds.add(questionId);
                    }
                }
                
                log.info("Found {} archived questions in quiz {}", archivedIds.size(), quizId);
                return archivedIds;
            }
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            // Handle 401, 403, 404, etc. - return empty list to allow quiz editing
            log.warn("Failed to check archived status for quiz {} (HTTP {}): {}. Allowing quiz edit to proceed.", 
                    quizId, e.getStatusCode().value(), e.getMessage());
            return new ArrayList<>();
        } catch (RestClientException e) {
            log.warn("Failed to check archived status for quiz {} (network error): {}. Allowing quiz edit to proceed.", 
                    quizId, e.getMessage());
            return new ArrayList<>();
        } catch (Exception e) {
            log.warn("Failed to check archived status for quiz {}: {}. Allowing quiz edit to proceed.", 
                    quizId, e.getMessage());
            // Return empty list as safe default - don't block if service is unavailable
        }
        
        return new ArrayList<>();
    }
    
    /**
     * Validate if quiz can be assigned (not deleted and has questions)
     */
    public void validateQuizForAssignment(Integer quizId) {
        Quiz quiz = quizRepository.findById(quizId)
                .filter(q -> Boolean.TRUE.equals(q.getIsActive()) && q.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Quiz not found or deleted. Cannot assign deleted quiz."));
        
        List<com.example.quiz.entity.QuizQuestion> quizQuestions = 
            quizQuestionRepository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId.longValue());
        
        if (quizQuestions.isEmpty()) {
            throw new RuntimeException("Cannot assign quiz. Quiz has no questions.");
        }
    }

    /**
     * Get all assignments including deleted ones (for admin purposes)
     */
    public List<QuizAssignmentDTO> getAllAssignmentsIncludingDeleted() {
        List<QuizAssignment> assignments = assignmentRepository.findAll();
        return assignments.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all active assignments (for inter-service communication)
     */
    public List<QuizAssignmentDTO> getAllActiveAssignments() {
        List<QuizAssignment> assignments = assignmentRepository.findAllActive();
        return assignments.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get soft-deleted assignments only (for restore purposes)
     */
    public List<QuizAssignmentDTO> getDeletedAssignments() {
        List<QuizAssignment> assignments = assignmentRepository.findByDeletedAtIsNotNull();
        return assignments.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Generate magic link for quiz assignment locally using quiz service database
     */
    private String generateQuizAssignmentMagicLink(Long candidateId, Integer quizId, LocalDateTime expiresAt) {
        try {
            log.info("Generating magic link locally for candidate {} and quiz {}", candidateId, quizId);
            
            // Get QUIZ_ASSIGNMENT purpose from local database
            MagicLinkPurpose quizAssignmentPurpose = magicLinkPurposeRepository.findByPurposeKey("QUIZ_ASSIGNMENT")
                    .orElseThrow(() -> new RuntimeException("Magic link purpose QUIZ_ASSIGNMENT not found in quiz service database"));
            
            // Generate UUID token
            String token = UUID.randomUUID().toString();
            
            // Set expiration (default to 7 days if not provided)
            LocalDateTime expiration = expiresAt != null ? expiresAt : LocalDateTime.now().plusDays(7);
            
            // Create and save magic link
            MagicLink magicLink = new MagicLink();
            magicLink.setTokenHash(token); // Store token directly (or hash if needed)
            magicLink.setPurposeId(quizAssignmentPurpose.getId());
            magicLink.setCandidateId(candidateId);
            magicLink.setQuizId(quizId.longValue());
            magicLink.setExpiresAt(expiration);
            magicLink.setUsed(false);
            magicLink.setCreatedAt(LocalDateTime.now());
            
            magicLinkRepository.save(magicLink);
            
            log.info("Successfully generated magic link token for candidate {} and quiz {}", candidateId, quizId);
            return token;
            
        } catch (Exception e) {
            log.error("Failed to generate magic link locally for candidate {} and quiz {}: {}", candidateId, quizId, e.getMessage(), e);
            throw new RuntimeException("Failed to generate magic link: " + e.getMessage());
        }
    }

    private void sendAssignmentEmail(QuizAssignment assignment, Long candidateId) {
        sendAssignmentEmail(assignment, candidateId, null, null);
    }
    
    private void sendAssignmentEmail(QuizAssignment assignment, Long candidateId, String candidateEmail, String candidateName) {
        try {
            // If email and name are provided, use them directly (optimization)
            if (candidateEmail != null && candidateName != null) {
                log.info("Using provided candidate email and name for assignment ID: {}", assignment.getAssignmentId());
                sendEmailWithFallback(assignment, candidateEmail, candidateName);
                return;
            }
            
            // Otherwise, get candidate information from authentication service
            log.info("Fetching candidate info from auth service for candidate ID: {}", candidateId);
            CandidateInfoDTO candidateInfo = getCandidateInfoFromAuthService(candidateId);
            if (candidateInfo == null) {
                log.error("Candidate not found with ID: {} from auth service, cannot send email", candidateId);
                throw new RuntimeException("Candidate not found with ID: " + candidateId);
            }

            String email = candidateInfo.getEmail();
            String name = candidateInfo.getFullName();
            
            log.info("Retrieved candidate info - Email: {}, Name: {}", email, name);
            sendEmailWithFallback(assignment, email, name);
            
        } catch (Exception e) {
            log.error("=== CRITICAL: Failed to send assignment email for assignment ID {} ===",
                     assignment.getAssignmentId(), e);
            // Don't throw - we don't want assignment creation to fail if email fails
            // But log it prominently so we know about it
        }
    }
    
    private void sendEmailWithFallback(QuizAssignment assignment, String candidateEmail, String candidateName) {
        try {
            log.info("=== Starting email send process for assignment ID: {} ===", assignment.getAssignmentId());
            log.info("Candidate Email: {}, Candidate Name: {}", candidateEmail, candidateName);
            
            // Generate magic link token via auth service
            Long candidateId = assignment.getCandidateId();
            Integer quizId = assignment.getQuiz().getQuizId().intValue();
            LocalDateTime endTime = assignment.getEndTime();
            String magicToken = this.generateQuizAssignmentMagicLink(candidateId, quizId, endTime);
            
            log.info("Generated magic token: {}", magicToken != null ? "SUCCESS" : "FAILED");
            
            // Build quiz access URL with magic token
            String quizLink = frontendUrl + "/candidate-login?token=" + magicToken;
            log.info("Quiz link: {}", quizLink);
            
            // Use assignment's start and end times (endTime already declared above)
            LocalDateTime startTime = assignment.getStartTime();

            log.info("Sending assignment email for quiz '{}' to {} ({})",
                     assignment.getQuiz().getTitle(), candidateName, candidateEmail);
            log.info("Email parameters - Quiz: {}, Start: {}, End: {}", 
                     assignment.getQuiz().getTitle(), startTime, endTime);

            // Send the email (this is async, so we log before and after)
            emailService.sendQuizAssignmentEmail(
                    candidateEmail,
                    candidateName,
                    assignment.getQuiz().getTitle(),
                    quizLink,
                    startTime,
                    endTime
            );
            
            log.info("Email service call completed for assignment ID: {} (Note: Email is sent asynchronously)", 
                     assignment.getAssignmentId());
        } catch (Exception e) {
            log.error("=== FAILED to send email via fallback mechanism for assignment ID {} ===", 
                     assignment.getAssignmentId(), e);
            log.error("Error details: {}", e.getMessage(), e);
            // Re-throw to ensure we know about the failure
            throw new RuntimeException("Failed to send assignment email: " + e.getMessage(), e);
        }
    }

    private CandidateInfoDTO getCandidateInfoFromAuthService(Long candidateId) {
        try {
            String url = authServiceUrl + "/candidates/" + candidateId + "/user";
            log.debug("Calling auth service to get candidate info: {}", url);
            
            CandidateInfoDTO candidateInfo = restTemplate.getForObject(url, CandidateInfoDTO.class);
            
            if (candidateInfo != null && candidateInfo.getUserId() != null) {
                log.info("Successfully retrieved candidate info: email={}, name={}",
                         candidateInfo.getEmail(), candidateInfo.getFullName());
                return candidateInfo;
            }
            
            log.warn("Invalid candidate info received from auth service for ID: {}", candidateId);
            if (candidateInfo != null) {
                log.warn("Candidate info details: {}", candidateInfo);
            }
            return null;
            
        } catch (RestClientException e) {
            log.error("Failed to get candidate info from auth service for ID {}: {}", candidateId, e.getMessage());
            return null;
        }
    }

    /**
     * Create candidate in authentication service during assignment process
     */
    private Long createCandidateInAuthService(String email, String fullName, Long assignedBy) {
        try {
            // First, get the admin email from userId
            String assignedByEmail = "system@testmian.com"; // Default fallback
            if (assignedBy != null && assignedBy > 0) {
                try {
                    // Use /auth/user/{userId} endpoint which is public and returns user details
                    String userUrl = authServiceUrl + "/auth/user/" + assignedBy;
                    log.debug("Fetching admin email for userId: {}", assignedBy);
                    ResponseEntity<Map> userResponse = restTemplate.getForEntity(userUrl, Map.class);
                    if (userResponse.getStatusCode().is2xxSuccessful() && userResponse.getBody() != null) {
                        Map<String, Object> userData = userResponse.getBody();
                        Object emailObj = userData.get("email");
                        if (emailObj != null) {
                            assignedByEmail = emailObj.toString();
                            log.debug("Retrieved admin email: {}", assignedByEmail);
                        } else {
                            log.warn("Email not found in user data for userId: {}, using default", assignedBy);
                        }
                    } else {
                        log.warn("Could not fetch user for userId: {}, using default", assignedBy);
                    }
                } catch (Exception e) {
                    log.warn("Failed to fetch user email for userId {}: {}, using default email", assignedBy, e.getMessage());
                }
            }
            
            // Use internal endpoint that doesn't require authentication
            String url = authServiceUrl + "/candidates/internal-create";
            log.info("Creating candidate in auth service: {} ({}) assigned by: {}", email, fullName, assignedByEmail);
            
            // Prepare request parameters
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            
            // Build URL-encoded form data
            StringBuilder formData = new StringBuilder();
            formData.append("email=").append(URLEncoder.encode(email, StandardCharsets.UTF_8));
            formData.append("&fullName=").append(URLEncoder.encode(fullName, StandardCharsets.UTF_8));
            formData.append("&assignedByEmail=").append(URLEncoder.encode(assignedByEmail, StandardCharsets.UTF_8));
            
            HttpEntity<String> entity = new HttpEntity<>(formData.toString(), headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            
            log.debug("Auth service response status: {}, body: {}", response.getStatusCode(), response.getBody());
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                Object candidateIdObj = responseBody.get("candidateId");
                
                if (candidateIdObj != null) {
                    Long id;
                    if (candidateIdObj instanceof Number) {
                        id = ((Number) candidateIdObj).longValue();
                    } else {
                        id = Long.valueOf(candidateIdObj.toString());
                    }
                    log.info("Successfully created candidate with ID: {} for email: {}", id, email);
                    return id;
                } else {
                    log.error("Candidate ID not found in response. Response body: {}", responseBody);
                    throw new RuntimeException("Candidate ID not returned from auth service. Response: " + responseBody);
                }
            } else {
                log.error("Failed to create candidate. Status: {}, Body: {}", response.getStatusCode(), response.getBody());
                throw new RuntimeException("Failed to create candidate in auth service. Status: " + response.getStatusCode());
            }
            
        } catch (RestClientException e) {
            log.error("Failed to create candidate in auth service for {}: {}", email, e.getMessage(), e);
            throw new RuntimeException("Failed to create candidate: " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Unexpected error creating candidate in auth service for {}: {}", email, e.getMessage(), e);
            throw new RuntimeException("Failed to create candidate: " + e.getMessage(), e);
        }
    }

    /**
     * Get candidate ID by email from authentication service
     */
    private Long getCandidateIdByEmail(String email) {
        try {
            String url = authServiceUrl + "/candidates/by-email/" + URLEncoder.encode(email, StandardCharsets.UTF_8);
            log.debug("Getting candidate ID by email: {}", email);
            
            CandidateInfoDTO candidateInfo = restTemplate.getForObject(url, CandidateInfoDTO.class);
            
            if (candidateInfo != null && candidateInfo.getUserId() != null) {
                log.info("Found candidate ID: {} for email: {}", candidateInfo.getUserId(), email);
                return candidateInfo.getUserId();
            }
            
            throw new RuntimeException("Candidate not found after creation");
            
        } catch (RestClientException e) {
            log.error("Failed to get candidate ID by email {}: {}", email, e.getMessage());
            throw new RuntimeException("Failed to retrieve candidate after creation: " + e.getMessage());
        }
    }

    private QuizAssignmentDTO toDTO(QuizAssignment assignment) {
        QuizAssignmentDTO dto = new QuizAssignmentDTO();
        dto.setAssignmentId(assignment.getAssignmentId());
        dto.setQuizId(assignment.getQuiz().getQuizId().intValue());
        dto.setCandidateId(assignment.getCandidateId());
        dto.setStartTime(assignment.getStartTime());
        dto.setEndTime(assignment.getEndTime());
        
        dto.setAssignedBy(assignment.getAssignedBy());
        dto.setAssignedAt(assignment.getAssignedAt());
        dto.setUpdatedAt(assignment.getUpdatedAt());
        dto.setDeletedAt(assignment.getDeletedAt());
        dto.setUpdatedBy(assignment.getUpdatedBy());
        dto.setDeletedBy(assignment.getDeletedBy());
        
        // Set quiz title for inter-service communication
        if (assignment.getQuiz() != null) {
            dto.setQuizTitle(assignment.getQuiz().getTitle());
        }
        
        return dto;
    }
    
    /**
     * Validate assignment time window before allowing quiz start
     */
    public void validateAssignmentTimeWindow(Long assignmentId) {
        QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                .filter(a -> a.getDeletedAt() == null)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));
        
        LocalDateTime now = LocalDateTime.now();
        
        if (now.isBefore(assignment.getStartTime())) {
            throw new IllegalStateException("Quiz is not yet active. It will open at " + assignment.getStartTime());
        }
        
        if (now.isAfter(assignment.getEndTime())) {
            throw new IllegalStateException("Quiz time window has expired. It closed at " + assignment.getEndTime());
        }
    }

    /**
     * Derive full name from email address
     * Uses the part before @ as the name and formats it properly
     */
    private String deriveNameFromEmail(String email) {
        if (email == null || !email.contains("@")) {
            return "Unknown User";
        }
        
        String username = email.substring(0, email.indexOf("@"));
        
        // Replace dots and underscores with spaces
        String[] parts = username.split("[._-]+");
        
        if (parts.length == 1) {
            // Single part - capitalize first letter
            return capitalize(parts[0]);
        } else {
            // Multiple parts - capitalize each part
            StringBuilder name = new StringBuilder();
            for (String part : parts) {
                if (!part.isEmpty()) {
                    if (name.length() > 0) {
                        name.append(" ");
                    }
                    name.append(capitalize(part));
                }
            }
            return name.toString();
        }
    }

    /**
     * Validate magic link token for quiz assignment
     */
    public Map<String, Object> validateMagicLink(String token) {
        if (token == null || token.trim().isEmpty()) {
            throw new RuntimeException("Token is required");
        }

        Optional<MagicLink> optionalLink = magicLinkRepository.findByTokenHashAndUsedFalse(token);
        
        if (optionalLink.isEmpty()) {
            throw new RuntimeException("Invalid or already used magic link");
        }

        MagicLink magicLink = optionalLink.get();

        // Check expiration
        if (magicLink.getExpiresAt() == null) {
            throw new RuntimeException("Magic link has invalid expiration date");
        }

        if (magicLink.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Magic link has expired");
        }

        // Get candidate info from auth service
        CandidateInfoDTO candidateInfo = getCandidateInfoFromAuthService(magicLink.getCandidateId());
        
        if (candidateInfo == null) {
            throw new RuntimeException("Candidate not found");
        }

        // Build response
        Map<String, Object> response = new HashMap<>();
        response.put("valid", true);
        response.put("status", "VALID");
        response.put("purpose", "QUIZ_ASSIGNMENT");
        response.put("candidateId", magicLink.getCandidateId());
        response.put("quizId", magicLink.getQuizId());
        response.put("email", candidateInfo.getEmail());
        response.put("fullName", candidateInfo.getFullName());
        response.put("userId", candidateInfo.getUserId());

        return response;
    }

    /**
     * Mark magic link as used when quiz attempt is successfully started
     * This should be called AFTER the quiz attempt has been successfully created
     * @param assignmentId The assignment ID
     */
    @Transactional
    public void markMagicLinkAsUsed(Long assignmentId) {
        try {
            log.info("Marking magic link as used for assignment: {}", assignmentId);
            
            // Get assignment to find candidateId and quizId
            QuizAssignment assignment = assignmentRepository.findById(assignmentId)
                    .filter(a -> a.getDeletedAt() == null)
                    .orElseThrow(() -> new RuntimeException("Assignment not found"));
            
            Long candidateId = assignment.getCandidateId();
            Long quizId = assignment.getQuiz().getQuizId();
            
            // Find the magic link for this assignment (candidateId + quizId, not yet used)
            Optional<MagicLink> magicLinkOpt = magicLinkRepository.findByCandidateIdAndQuizIdAndUsedFalse(candidateId, quizId);
            
            if (magicLinkOpt.isPresent()) {
                MagicLink magicLink = magicLinkOpt.get();
                
                // Validate that the magic link is still valid (not expired)
                if (magicLink.getExpiresAt() != null && magicLink.getExpiresAt().isAfter(LocalDateTime.now())) {
                    // Mark as used - ONLY after successful quiz attempt start
                    magicLink.setUsed(true);
                    magicLink.setUsedAt(LocalDateTime.now());
                    magicLinkRepository.save(magicLink);
                    log.info("Successfully marked magic link as used for assignment: {} (candidateId: {}, quizId: {})", 
                            assignmentId, candidateId, quizId);
                } else {
                    log.warn("Magic link for assignment {} is expired, not marking as used", assignmentId);
                }
            } else {
                log.warn("No unused magic link found for assignment: {} (candidateId: {}, quizId: {})", 
                        assignmentId, candidateId, quizId);
            }
        } catch (Exception e) {
            log.error("Failed to mark magic link as used for assignment {}: {}", assignmentId, e.getMessage(), e);
            // Don't throw exception - quiz attempt is already started, this is just cleanup
        }
    }

    /**
     * Capitalize first letter of a string
     */
    private String capitalize(String str) {
        if (str == null || str.isEmpty()) {
            return str;
        }
        return Character.toUpperCase(str.charAt(0)) + str.substring(1).toLowerCase();
    }
}