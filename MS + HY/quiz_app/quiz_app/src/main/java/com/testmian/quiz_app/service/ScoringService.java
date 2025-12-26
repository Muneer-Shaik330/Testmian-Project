package com.testmian.quiz_app.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.entity.AttemptAnswerEntity;
import com.testmian.quiz_app.entity.Score;
import com.testmian.quiz_app.repository.QuizAttemptRepository;
import com.testmian.quiz_app.repository.AttemptAnswerRepository;
import com.testmian.quiz_app.repository.ScoreRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ScoringService {

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private AttemptAnswerRepository attemptAnswerRepository;

    @Autowired
    private ScoreRepository scoreRepository;

    @Autowired
    private ServiceCommunicationService serviceCommunicationService;

    @Autowired
    private AuditService auditService;

    private static final Logger log = LoggerFactory.getLogger(ScoringService.class);

    /**
     * Calculate and save scores for a given quiz attempt
     * Simplified version following the monolithic pattern but adapted for microservices
     */
    @Transactional
    public void calculateAndSaveScores(Long attemptId) {
        log.info("ScoringService: Calculating and saving scores for attempt: {}", attemptId);

        // 1. Get quiz attempt from database
        QuizAttemptEntity attempt = quizAttemptRepository.findById(attemptId)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));

        // 2. Get all answers for this attempt
        List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attemptId);

        // 3. Calculate overall score
        double totalScore = answers.stream()
                .filter(a -> a.getMarksObtained() != null)
                .mapToDouble(AttemptAnswerEntity::getMarksObtained)
                .sum();

        // 4. Update attempt with calculated score
        attempt.setTotalScore(totalScore);
        quizAttemptRepository.save(attempt);

        // 5. Calculate total score summary
        int correctAnswers = (int) answers.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsCorrect()))
                .count();

        // 6. Get assignment and candidate details from services
        Map<String, Object> assignmentInfo = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
        Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(attempt.getCandidateId());

        // 6a. Get total questions in the quiz - hardcoded to 10 for all quizzes
        final int TOTAL_QUESTIONS = 10;
        int totalQuestions = TOTAL_QUESTIONS;

        // 7. Extract candidate information - try multiple field names
        Long candidateId = attempt.getCandidateId();
        String candidateName = "Unknown";
        String candidateEmail = "unknown@example.com";

        if (candidateInfo != null) {
            // Check if response is marked as mock data
            Boolean isMockData = (Boolean) candidateInfo.get("isMockData");
            if (Boolean.TRUE.equals(isMockData)) {
                log.warn("Candidate info response is marked as mock data for candidateId: {}", candidateId);
            }

            // Try different field names that might be returned from auth service
            candidateName = (String) candidateInfo.get("candidateName");
            if (candidateName == null || candidateName.equals("Unknown") || candidateName.equals("John Doe") || candidateName.startsWith("MOCK_USER_")) {
                candidateName = (String) candidateInfo.get("fullName");
            }
            if (candidateName == null || candidateName.equals("Unknown") || candidateName.equals("John Doe") || candidateName.startsWith("MOCK_USER_")) {
                candidateName = (String) candidateInfo.get("name");
            }
            if (candidateName == null || candidateName.equals("Unknown") || candidateName.equals("John Doe") || candidateName.startsWith("MOCK_USER_")) {
                log.error("Could not extract valid candidate name for candidateId: {}, candidateInfo: {}", candidateId, candidateInfo);
                candidateName = "Unknown";
            }

            candidateEmail = (String) candidateInfo.get("candidateEmail");
            if (candidateEmail == null || candidateEmail.equals("unknown@example.com") || candidateEmail.contains("mock.user") || candidateEmail.contains("john.doe")) {
                candidateEmail = (String) candidateInfo.get("email");
            }
            if (candidateEmail == null || candidateEmail.equals("unknown@example.com") || candidateEmail.contains("mock.user") || candidateEmail.contains("john.doe")) {
                log.error("Could not extract valid candidate email for candidateId: {}, candidateInfo: {}", candidateId, candidateInfo);
                candidateEmail = "unknown@example.com";
            }

            log.info("Extracted candidate info for candidateId {} - Name: {}, Email: {}", candidateId, candidateName, candidateEmail);
        } else {
            log.error("Could not fetch candidate info for candidateId: {}, candidateInfo is null. Using defaults.", candidateId);
        }

        // 8. Save overall score to scores table (only overall score, no category-wise)
        Score overallScore = new Score();
        overallScore.setAttemptId(attemptId);
        overallScore.setCandidateId(candidateId);
        overallScore.setCandidateName(candidateName);
        overallScore.setCandidateEmail(candidateEmail);
        overallScore.setTotalQuestions(totalQuestions);
        overallScore.setCorrectAnswers(correctAnswers);
        overallScore.setScore((float) totalScore);
        overallScore.setCreatedAt(LocalDateTime.now());
        overallScore.setCreatedBy(candidateId); // Using candidate as creator

        scoreRepository.save(overallScore);

        // 10. Log the scoring action
        try {
            auditService.logQuizAction(candidateId, "SCORE_CALCULATE", overallScore.getScoreId(),
                    String.format("Calculated total score: %.2f (%d/%d)", totalScore, correctAnswers, totalQuestions),
                    null, null, null);
        } catch (Exception e) {
            log.warn("Failed to log scoring action: {}", e.getMessage());
        }

        log.info("Score calculation and saving completed for attempt {}: {} points ({} correct out of {})",
                attemptId, totalScore, correctAnswers, totalQuestions);
    }

}