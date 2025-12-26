package com.testmian.quiz_app.service;

import org.springframework.stereotype.Service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.Set;
import java.util.HashSet;
import java.util.stream.Collectors;
import java.util.Optional;
import java.time.LocalDateTime;
import java.time.Duration;

import com.testmian.quiz_app.entity.Score;
import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.entity.AttemptAnswerEntity;
import com.testmian.quiz_app.entity.PolicyViolationType;
import com.testmian.quiz_app.repository.QuizAttemptRepository;
import com.testmian.quiz_app.repository.ScoreRepository;
import com.testmian.quiz_app.repository.AttemptAnswerRepository;
import com.testmian.quiz_app.repository.QuizViolationRepository;
import com.testmian.quiz_app.repository.PolicyViolationTypeRepository;

@Service
public class AnalyticsService {

	 private static final Logger log = LoggerFactory.getLogger(AnalyticsService.class);
    private final QuizAttemptRepository quizAttemptRepository;
    private final ScoreRepository scoreRepository;
    private final AttemptAnswerRepository attemptAnswerRepository;
    private final ServiceCommunicationService serviceCommunicationService;
    private final QuizViolationRepository quizViolationRepository;
    private final PolicyViolationTypeRepository policyViolationTypeRepository;

    @Autowired
    public AnalyticsService(QuizAttemptRepository quizAttemptRepository,
                           ScoreRepository scoreRepository,
                           AttemptAnswerRepository attemptAnswerRepository,
                           ServiceCommunicationService serviceCommunicationService,
                           QuizViolationRepository quizViolationRepository,
                           PolicyViolationTypeRepository policyViolationTypeRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.scoreRepository = scoreRepository;
        this.attemptAnswerRepository = attemptAnswerRepository;
        this.serviceCommunicationService = serviceCommunicationService;
        this.quizViolationRepository = quizViolationRepository;
        this.policyViolationTypeRepository = policyViolationTypeRepository;
        log.info("AnalyticsService initialized with all required repositories and services");
    }
    
    /**
     * Get dashboard overview with system-wide analytics
     */
    public Map<String, Object> getDashboardOverview() {
        log.info("AnalyticsService.getDashboardOverview() - Generating system-wide dashboard overview");
        
        try {
            // Get all quiz attempts from local database
            List<QuizAttemptEntity> allAttempts = quizAttemptRepository.findAll();
            
            // Get all scores from local database
            List<Score> allScores = scoreRepository.findAll();
            
            // Get quiz and candidate counts from quiz creation service
            long totalQuizzes = serviceCommunicationService.getTotalQuizzesCount();
            long totalCandidates = serviceCommunicationService.getTotalCandidatesCount();
            
            // Get total questions count from question bank service
            long totalQuestions = serviceCommunicationService.getTotalQuestionsCount();
            
            // Calculate metrics
            long completedAttempts = allAttempts.stream()
                .filter(a -> a.getEndTime() != null)
                .count();
                
            double averageScore = allScores.stream()
                .mapToDouble(Score::getScore)
                .average()
                .orElse(0.0);
            
            Map<String, Object> overview = new HashMap<>();
            overview.put("totalQuizzes", totalQuizzes);
            overview.put("totalCandidates", totalCandidates);
            overview.put("totalAttempts", allAttempts.size());
            overview.put("completedAttempts", completedAttempts);
            overview.put("averageScore", averageScore);
            overview.put("totalQuestions", totalQuestions);
            
            log.info("Generated dashboard overview: {} quizzes, {} candidates, {} total attempts, {} completed", 
                    totalQuizzes, totalCandidates, allAttempts.size(), completedAttempts);
            
            return overview;
            
        } catch (Exception e) {
            log.error("Error generating dashboard overview: {}", e.getMessage(), e);
            
            // Return empty overview on error
            Map<String, Object> emptyOverview = new HashMap<>();
            emptyOverview.put("totalQuizzes", 0);
            emptyOverview.put("totalCandidates", 0);
            emptyOverview.put("totalAttempts", 0);
            emptyOverview.put("completedAttempts", 0);
            emptyOverview.put("averageScore", 0.0);
            emptyOverview.put("totalQuestions", 0);
            return emptyOverview;
        }
    }
    
    /**
     * Get latest test records for analytics dashboard
     */
    public List<Map<String, Object>> getLatestTestRecords() {
        log.info("AnalyticsService.getLatestTestRecords() - Getting latest test records");
        
        try {
            // Get all completed quiz attempts ordered by end time (most recent first)
            List<QuizAttemptEntity> completedAttempts = quizAttemptRepository.findAll().stream()
                .filter(attempt -> attempt.getEndTime() != null)
                .sorted((a1, a2) -> a2.getEndTime().compareTo(a1.getEndTime())) // Most recent first
                .collect(Collectors.toList());

            return completedAttempts.stream().map(attempt -> {
                try {
                Map<String, Object> record = new HashMap<>();
                record.put("attemptId", attempt.getAttemptId());
                record.put("candidateId", attempt.getCandidateId());
                
                // Get candidate information from quiz creation service
                    try {
                Map<String, Object> candidateInfo = serviceCommunicationService.getCandidateInfo(attempt.getCandidateId());
                if (candidateInfo != null) {
                            // Try multiple field names for candidate name
                            String candidateName = (String) candidateInfo.get("candidateName");
                            if (candidateName == null) candidateName = (String) candidateInfo.get("fullName");
                            if (candidateName == null) candidateName = (String) candidateInfo.get("name");
                            if (candidateName == null) candidateName = "Unknown";
                            
                            // Try multiple field names for candidate email
                            String candidateEmail = (String) candidateInfo.get("candidateEmail");
                            if (candidateEmail == null) candidateEmail = (String) candidateInfo.get("email");
                            if (candidateEmail == null) candidateEmail = "N/A";
                            
                            record.put("candidateName", candidateName);
                            record.put("candidateEmail", candidateEmail);
                            record.put("fullName", candidateName); // Also include fullName for frontend
                        } else {
                            record.put("candidateName", "Unknown");
                            record.put("candidateEmail", "N/A");
                            record.put("fullName", "Unknown");
                        }
                    } catch (Exception e) {
                        log.warn("Could not get candidate info for candidateId {}: {}", attempt.getCandidateId(), e.getMessage());
                        record.put("candidateName", "Unknown");
                        record.put("candidateEmail", "N/A");
                        record.put("fullName", "Unknown");
                }
                
                // Get assignment information from quiz creation service
                    Integer quizId = null;
                    String quizTitle = "Unknown Quiz";
                    Integer totalQuestionsInQuiz = 0;
                    
                    try {
                Map<String, Object> assignment = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
                if (assignment != null) {
                            Object quizIdObj = assignment.get("quizId");
                            if (quizIdObj != null) {
                                if (quizIdObj instanceof Integer) {
                                    quizId = (Integer) quizIdObj;
                                } else if (quizIdObj instanceof Number) {
                                    quizId = ((Number) quizIdObj).intValue();
                                }
                            }
                            Object titleObj = assignment.get("quizTitle");
                            if (titleObj != null) {
                                quizTitle = titleObj.toString();
                            }
                            
                            // Get total questions in the quiz (not just answered)
                            if (quizId != null) {
                                try {
                                    Map<String, Object> quizDetails = serviceCommunicationService.getQuizDetails(quizId.longValue());
                                    if (quizDetails != null) {
                                        Object totalQObj = quizDetails.get("totalQuestions");
                                        if (totalQObj != null) {
                                            if (totalQObj instanceof Integer) {
                                                totalQuestionsInQuiz = (Integer) totalQObj;
                                            } else if (totalQObj instanceof Number) {
                                                totalQuestionsInQuiz = ((Number) totalQObj).intValue();
                                            }
                                        }
                                    }
                                } catch (Exception e) {
                                    log.warn("Could not get quiz details for quizId {}: {}", quizId, e.getMessage());
                                }
                            }
                        }
                    } catch (Exception e) {
                        log.warn("Could not get assignment info for assignmentId {}: {}", attempt.getAssignmentId(), e.getMessage());
                    }
                    
                    record.put("quizId", quizId);
                    record.put("quizTitle", quizTitle);
                record.put("startTime", attempt.getStartTime());
                record.put("endTime", attempt.getEndTime());
                record.put("totalScore", attempt.getTotalScore());
                record.put("autoSubmitted", attempt.getAutoSubmitted());

                // Get score details if available
                    Integer correctAnswers = 0;
                    try {
                List<Score> scores = scoreRepository.findByAttemptId(attempt.getAttemptId());
                if (!scores.isEmpty()) {
                            // Since we no longer store category-wise scores, just get the first (and only) score
                            Score overallScore = scores.get(0);
                            
                            correctAnswers = overallScore.getCorrectAnswers() != null ? overallScore.getCorrectAnswers() : 0;
                            record.put("correctAnswers", correctAnswers);
                            
                            // Use total questions from quiz, not from score
                            if (totalQuestionsInQuiz > 0) {
                                record.put("totalQuestions", totalQuestionsInQuiz);
                            } else {
                                // Fallback to score's totalQuestions if quiz total not available
                                record.put("totalQuestions", overallScore.getTotalQuestions() != null ? overallScore.getTotalQuestions() : 0);
                            }
                            
                            // Calculate percentage based on quiz total questions
                            if (totalQuestionsInQuiz > 0) {
                                double percentage = (correctAnswers.doubleValue() / totalQuestionsInQuiz) * 100;
                                record.put("percentage", percentage);
                            } else {
                                record.put("percentage", overallScore.getScore() != null ? overallScore.getScore() : 0.0);
                            }
                        } else {
                            // If no Score entity exists, calculate from attempt answers
                            try {
                                List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attempt.getAttemptId());
                                correctAnswers = (int) answers.stream()
                                    .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                                    .count();
                                
                                record.put("correctAnswers", correctAnswers);
                                record.put("totalQuestions", totalQuestionsInQuiz > 0 ? totalQuestionsInQuiz : answers.size());
                                
                                // Calculate percentage
                                int totalQ = totalQuestionsInQuiz > 0 ? totalQuestionsInQuiz : answers.size();
                                if (totalQ > 0) {
                                    double percentage = (correctAnswers.doubleValue() / totalQ) * 100;
                                    record.put("percentage", percentage);
                                } else {
                                    record.put("percentage", 0.0);
                                }
                                
                                log.debug("Calculated correct answers from attempt answers for attemptId {}: {} correct out of {}", 
                                    attempt.getAttemptId(), correctAnswers, totalQ);
                            } catch (Exception e2) {
                                log.warn("Could not calculate correct answers from attempt answers for attemptId {}: {}", 
                                    attempt.getAttemptId(), e2.getMessage());
                                record.put("correctAnswers", 0);
                                record.put("totalQuestions", totalQuestionsInQuiz);
                                record.put("percentage", 0.0);
                            }
                        }
                    } catch (Exception e) {
                        log.warn("Could not get scores for attemptId {}: {}", attempt.getAttemptId(), e.getMessage());
                        // Try to calculate from attempt answers as fallback
                        try {
                            List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByAttemptId(attempt.getAttemptId());
                            correctAnswers = (int) answers.stream()
                                .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                                .count();
                            
                            record.put("correctAnswers", correctAnswers);
                            record.put("totalQuestions", totalQuestionsInQuiz > 0 ? totalQuestionsInQuiz : answers.size());
                            
                            int totalQ = totalQuestionsInQuiz > 0 ? totalQuestionsInQuiz : answers.size();
                            if (totalQ > 0) {
                                double percentage = (correctAnswers.doubleValue() / totalQ) * 100;
                                record.put("percentage", percentage);
                            } else {
                                record.put("percentage", 0.0);
                            }
                        } catch (Exception e2) {
                            record.put("correctAnswers", 0);
                            record.put("totalQuestions", totalQuestionsInQuiz);
                            record.put("percentage", 0.0);
                        }
                }

                return record;
                } catch (Exception e) {
                    log.error("Error processing attempt {}: {}", attempt.getAttemptId(), e.getMessage(), e);
                    // Return a minimal record to avoid breaking the entire list
                    Map<String, Object> minimalRecord = new HashMap<>();
                    minimalRecord.put("attemptId", attempt.getAttemptId());
                    minimalRecord.put("candidateId", attempt.getCandidateId());
                    minimalRecord.put("candidateName", "Error loading");
                    minimalRecord.put("candidateEmail", "N/A");
                    minimalRecord.put("quizId", null);
                    minimalRecord.put("quizTitle", "Error loading");
                    minimalRecord.put("startTime", attempt.getStartTime());
                    minimalRecord.put("endTime", attempt.getEndTime());
                    minimalRecord.put("totalScore", attempt.getTotalScore() != null ? attempt.getTotalScore() : 0.0);
                    minimalRecord.put("autoSubmitted", attempt.getAutoSubmitted() != null ? attempt.getAutoSubmitted() : false);
                    minimalRecord.put("correctAnswers", 0);
                    minimalRecord.put("totalQuestions", 0);
                    minimalRecord.put("percentage", 0.0);
                    return minimalRecord;
                }
            }).collect(Collectors.toList());
            
        } catch (Exception e) {
            log.error("Error getting latest test records: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }

    /**
     * Get question analysis with correct answer percentage, difficulty, and average time spent
     * @param quizId Optional quiz ID to filter questions by specific quiz
     * @return Question analysis data with text, correct answer percentage, difficulty, and average time
     */
    public Map<String, Object> getQuestionAnalysis(Integer quizId) {
        log.info("AnalyticsService.getQuestionAnalysis() - Getting question analysis for quizId: {}", quizId);
        
        try {
            // Get question IDs based on quiz filter
            List<Long> questionIds;
            try {
                questionIds = getFilteredQuestionIds(quizId, null, null);
        } catch (Exception e) {
                log.error("Error getting filtered question IDs for quizId {}: {}", quizId, e.getMessage(), e);
                // Return empty result instead of throwing
                Map<String, Object> emptyAnalysis = new HashMap<>();
                emptyAnalysis.put("questions", new ArrayList<>());
                emptyAnalysis.put("totalQuestions", 0);
                return emptyAnalysis;
            }
            
            if (questionIds == null || questionIds.isEmpty()) {
                log.warn("No questions found for quizId: {}", quizId);
                Map<String, Object> emptyAnalysis = new HashMap<>();
                emptyAnalysis.put("questions", new ArrayList<>());
                emptyAnalysis.put("totalQuestions", 0);
                return emptyAnalysis;
            }
            
            List<Map<String, Object>> questionAnalysisList = new ArrayList<>();
            
            for (Long questionId : questionIds) {
                try {
                    Map<String, Object> questionData = new HashMap<>();
                    
                    // Get question details from question bank service
                    Map<String, Object> questionDetails = null;
                    try {
                        questionDetails = serviceCommunicationService.getQuestionDetails(questionId);
                        log.debug("Question details for ID {}: {}", questionId, questionDetails);
                    } catch (Exception e) {
                        log.warn("Could not get question details for question ID {}: {}", questionId, e.getMessage());
                    }
                
                    // Question text - try multiple field names
                    questionData.put("questionId", questionId);
                    String questionText = "Question " + questionId;
                    if (questionDetails != null) {
                        if (questionDetails.get("questionText") != null) {
                            questionText = questionDetails.get("questionText").toString();
                        } else if (questionDetails.get("text") != null) {
                            questionText = questionDetails.get("text").toString();
                        } else if (questionDetails.get("question_text") != null) {
                            questionText = questionDetails.get("question_text").toString();
                        }
                    }
                    questionData.put("questionText", questionText);
                    log.debug("Question {} text: {}", questionId, questionText);
                
                    // Difficulty level - handle nested structure
                    String difficulty = "Unknown";
                    if (questionDetails != null) {
                        Object difficultyObj = questionDetails.get("difficulty");
                        if (difficultyObj != null) {
                            if (difficultyObj instanceof Map) {
                                @SuppressWarnings("unchecked")
                                Map<String, Object> diffMap = (Map<String, Object>) difficultyObj;
                                // Try multiple field names for difficulty
                                if (diffMap.get("displayName") != null) {
                                    difficulty = diffMap.get("displayName").toString();
                                } else if (diffMap.get("difficultyName") != null) {
                                    difficulty = diffMap.get("difficultyName").toString();
                                } else if (diffMap.get("name") != null) {
                                    difficulty = diffMap.get("name").toString();
                                } else if (diffMap.get("difficultyKey") != null) {
                                    difficulty = diffMap.get("difficultyKey").toString();
                                } else if (diffMap.get("key") != null) {
                                    difficulty = diffMap.get("key").toString();
                                }
                            } else {
                                difficulty = difficultyObj.toString();
                            }
                        } else {
                            // Try direct difficulty fields
                            if (questionDetails.get("difficultyName") != null) {
                                difficulty = questionDetails.get("difficultyName").toString();
                            } else if (questionDetails.get("difficultyKey") != null) {
                                difficulty = questionDetails.get("difficultyKey").toString();
                            }
                        }
                    }
                    questionData.put("difficulty", difficulty);
                    log.debug("Question {} difficulty: {}", questionId, difficulty);
                
                // Get all answers for this question
                List<AttemptAnswerEntity> answers = attemptAnswerRepository.findByQuestionId(questionId);
                log.debug("Question {} has {} answers", questionId, answers.size());
                
                // Calculate correct answer percentage
                long totalAttempts = answers.size();
                long correctAnswers = 0;
                long nullCorrectCount = 0;
                
                if (!answers.isEmpty()) {
                    for (AttemptAnswerEntity answer : answers) {
                        Boolean isCorrect = answer.getIsCorrect();
                        if (isCorrect == null) {
                            nullCorrectCount++;
                            log.debug("Answer {} for question {} has null isCorrect field, attempting to validate option", 
                                answer.getAnswerId(), questionId);
                            
                            // Try to validate the option to determine correctness
                            try {
                                Long optionId = answer.getSelectedOptionId();
                                if (optionId != null) {
                                    Map<String, Object> optionValidation = serviceCommunicationService.validateOption(optionId);
                                    if (optionValidation != null) {
                                        Object isCorrectObj = optionValidation.get("isCorrect");
                                        if (isCorrectObj != null) {
                                            Boolean validatedIsCorrect = null;
                                            if (isCorrectObj instanceof Boolean) {
                                                validatedIsCorrect = (Boolean) isCorrectObj;
                                            } else if (isCorrectObj instanceof String) {
                                                validatedIsCorrect = Boolean.parseBoolean((String) isCorrectObj);
                } else {
                                                validatedIsCorrect = Boolean.parseBoolean(isCorrectObj.toString());
                                            }
                                            
                                            if (Boolean.TRUE.equals(validatedIsCorrect)) {
                                                correctAnswers++;
                                                log.debug("Answer {} validated as correct via option validation", answer.getAnswerId());
                        } else {
                                                log.debug("Answer {} validated as incorrect via option validation", answer.getAnswerId());
                                            }
                                        } else {
                                            log.warn("Option validation for answer {} returned null isCorrect", answer.getAnswerId());
                                        }
                                    } else {
                                        log.warn("Option validation for answer {} returned null response", answer.getAnswerId());
                                    }
                                } else {
                                    log.warn("Answer {} has null selectedOptionId, cannot validate", answer.getAnswerId());
                                }
                            } catch (Exception e) {
                                log.warn("Could not validate option for answer {}: {}", answer.getAnswerId(), e.getMessage());
                            }
                        } else if (Boolean.TRUE.equals(isCorrect)) {
                            correctAnswers++;
                            log.debug("Answer {} marked as correct (isCorrect=true)", answer.getAnswerId());
                        } else {
                            log.debug("Answer {} marked as incorrect (isCorrect=false)", answer.getAnswerId());
                        }
                    }
                    
                    if (nullCorrectCount > 0) {
                        log.warn("Question {} has {} answers with null isCorrect field (out of {} total)", 
                            questionId, nullCorrectCount, totalAttempts);
                    }
                } else {
                    log.warn("Question {} has no answers in the database", questionId);
                }
                
                double correctPercentage = totalAttempts > 0 ? ((double) correctAnswers / totalAttempts) * 100 : 0;
                
                questionData.put("totalAttempts", totalAttempts);
                questionData.put("correctAnswers", correctAnswers);
                questionData.put("correctAnswerPercentage", correctPercentage);
                log.info("Question {}: {} total attempts, {} correct, {}% correct ({} had null isCorrect)", 
                    questionId, totalAttempts, correctAnswers, correctPercentage, nullCorrectCount);
                
                // Calculate average time spent on this question
                double averageTimeSeconds = 0.0;
                if (!answers.isEmpty()) {
                    List<Long> timeSpentList = new ArrayList<>();
                    
                    for (AttemptAnswerEntity answer : answers) {
                        try {
                            // Get attempt to get start time
                            Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(answer.getAttemptId());
                            if (attemptOpt.isPresent()) {
                                QuizAttemptEntity attempt = attemptOpt.get();
                                LocalDateTime startTime = attempt.getStartTime();
                                LocalDateTime answeredAt = answer.getAnsweredAt();
                                
                                if (startTime != null && answeredAt != null) {
                                    // Calculate time difference in seconds
                                    long seconds = Duration.between(startTime, answeredAt).getSeconds();
                                    if (seconds >= 0) { // Only include valid time differences
                                        timeSpentList.add(seconds);
                                    }
                                }
                            }
        } catch (Exception e) {
                            log.warn("Could not calculate time for answer {}: {}", answer.getAnswerId(), e.getMessage());
                        }
                    }
                    
                    if (!timeSpentList.isEmpty()) {
                        averageTimeSeconds = timeSpentList.stream()
                            .mapToLong(Long::longValue)
                            .average()
                            .orElse(0.0);
                    }
                }
                
                    questionData.put("averageTimeSpentSeconds", averageTimeSeconds);
                    questionData.put("averageTimeSpentFormatted", formatTime(averageTimeSeconds));
                    
                    questionAnalysisList.add(questionData);
                } catch (Exception e) {
                    log.error("Error processing question {}: {}", questionId, e.getMessage(), e);
                    // Skip this question and continue with others
                    continue;
                }
            }
            
            // Sort by correct answer percentage (ascending - hardest questions first)
            try {
                questionAnalysisList.sort((q1, q2) -> {
                    try {
                        Double pct1 = (Double) q1.get("correctAnswerPercentage");
                        Double pct2 = (Double) q2.get("correctAnswerPercentage");
                        if (pct1 == null) pct1 = 0.0;
                        if (pct2 == null) pct2 = 0.0;
                        return Double.compare(pct1, pct2);
                    } catch (Exception e) {
                        log.warn("Error sorting questions: {}", e.getMessage());
                        return 0;
                    }
                });
            } catch (Exception e) {
                log.warn("Error sorting question analysis list: {}", e.getMessage());
            }
            
            Map<String, Object> analysis = new HashMap<>();
            analysis.put("questions", questionAnalysisList);
            analysis.put("totalQuestions", questionAnalysisList.size());
            
            if (quizId != null) {
                analysis.put("quizId", quizId);
            }
            
            log.info("Generated question analysis for quizId {}: {} questions", quizId, questionAnalysisList.size());
            
            return analysis;
            
        } catch (Exception e) {
            log.error("Error generating question analysis for quizId {}: {}", quizId, e.getMessage(), e);
            
            Map<String, Object> errorAnalysis = new HashMap<>();
            errorAnalysis.put("questions", new ArrayList<>());
            errorAnalysis.put("totalQuestions", 0);
            errorAnalysis.put("error", e.getMessage());
            return errorAnalysis;
        }
    }
    
    /**
     * Format time in seconds to human-readable format
     */
    private String formatTime(double seconds) {
        if (seconds < 60) {
            return String.format("%.1fs", seconds);
        } else {
            long minutes = (long) (seconds / 60);
            long remainingSeconds = (long) (seconds % 60);
            return String.format("%dm %ds", minutes, remainingSeconds);
        }
    }

    /**
     * Helper method to get filtered question IDs based on parameters
     */
    private List<Long> getFilteredQuestionIds(Integer quizId, Long assignmentId, Long categoryId) {
        List<Long> questionIds = new ArrayList<>();
        
        try {
            if (quizId != null) {
                // Get question IDs from quiz through assignment attempts
                Map<String, Object> quizResponse = serviceCommunicationService.getQuizSummaryFromCreationService(quizId.longValue());
                List<Map<String, Object>> assignments = (List<Map<String, Object>>) quizResponse.get("assignments");
                
                if (assignments != null) {
                    for (Map<String, Object> assignment : assignments) {
                        Long assignmentIdFromService = ((Number) assignment.get("assignmentId")).longValue();
                        List<QuizAttemptEntity> assignmentAttempts = quizAttemptRepository.findByAssignmentIdOnly(assignmentIdFromService);
                        Set<Long> uniqueQuestionIds = new HashSet<>();
                        
                        for (QuizAttemptEntity attempt : assignmentAttempts) {
                            List<AttemptAnswerEntity> attemptAnswers = attemptAnswerRepository.findByAttemptId(attempt.getAttemptId());
                            for (AttemptAnswerEntity answer : attemptAnswers) {
                                uniqueQuestionIds.add(answer.getQuestionId());
                            }
                        }
                        questionIds.addAll(uniqueQuestionIds);
                    }
                }
        } else if (assignmentId != null) {
                // Get question IDs from specific assignment attempts
            List<QuizAttemptEntity> assignmentAttempts = quizAttemptRepository.findByAssignmentIdOnly(assignmentId);
                Set<Long> uniqueQuestionIds = new HashSet<>();
                
                for (QuizAttemptEntity attempt : assignmentAttempts) {
                    List<AttemptAnswerEntity> attemptAnswers = attemptAnswerRepository.findByAttemptId(attempt.getAttemptId());
                    for (AttemptAnswerEntity answer : attemptAnswers) {
                        uniqueQuestionIds.add(answer.getQuestionId());
                    }
                }
                questionIds.addAll(uniqueQuestionIds);
        } else {
                // Get all question IDs from attempt answers in local database
                List<AttemptAnswerEntity> allAnswers = attemptAnswerRepository.findAll();
                Set<Long> uniqueQuestionIds = allAnswers.stream()
                    .map(AttemptAnswerEntity::getQuestionId)
                    .collect(Collectors.toSet());
                questionIds.addAll(uniqueQuestionIds);
            }
            
            // Remove duplicates
            questionIds = questionIds.stream().distinct().collect(Collectors.toList());
            
        } catch (Exception e) {
            log.warn("Could not get question IDs: {}", e.getMessage());
            // Final fallback: get question IDs from attempt answers in local database
            try {
                List<AttemptAnswerEntity> allAnswers = attemptAnswerRepository.findAll();
                Set<Long> uniqueQuestionIds = allAnswers.stream()
                    .map(AttemptAnswerEntity::getQuestionId)
                    .collect(Collectors.toSet());
                questionIds = new ArrayList<>(uniqueQuestionIds);
            } catch (Exception ex) {
                log.warn("Could not get question IDs from local database: {}", ex.getMessage());
                questionIds = new ArrayList<>();
            }
        }
        
        return questionIds;
    }
    
    /**
     * Get daily quiz attempts for the last 7 days
     * Returns unique students who attempted quizzes per day
     */
    public List<Map<String, Object>> getDailyQuizAttempts() {
        log.info("Getting daily quiz attempts for last 7 days");
        try {
            LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
            List<QuizAttemptEntity> attempts = quizAttemptRepository.findAll().stream()
                .filter(attempt -> attempt.getStartTime() != null && attempt.getStartTime().isAfter(sevenDaysAgo))
                .collect(Collectors.toList());
            
            // Group by date and count unique students
            Map<String, Set<Long>> dailyUniqueStudents = new HashMap<>();
            Map<String, Integer> dailyAttemptCounts = new HashMap<>();
            
            for (QuizAttemptEntity attempt : attempts) {
                String dateKey = attempt.getStartTime().toLocalDate().toString();
                dailyUniqueStudents.computeIfAbsent(dateKey, k -> new HashSet<>()).add(attempt.getCandidateId());
                dailyAttemptCounts.put(dateKey, dailyAttemptCounts.getOrDefault(dateKey, 0) + 1);
            }
            
            // Generate last 7 days with data
            List<Map<String, Object>> result = new ArrayList<>();
            for (int i = 6; i >= 0; i--) {
                LocalDateTime date = LocalDateTime.now().minusDays(i);
                String dateKey = date.toLocalDate().toString();
                
                Map<String, Object> dayData = new HashMap<>();
                dayData.put("date", dateKey);
                dayData.put("uniqueStudents", dailyUniqueStudents.getOrDefault(dateKey, new HashSet<>()).size());
                dayData.put("attemptCount", dailyAttemptCounts.getOrDefault(dateKey, 0));
                result.add(dayData);
            }
            
            log.info("Generated daily quiz attempts data: {} days", result.size());
            return result;
        } catch (Exception e) {
            log.error("Error getting daily quiz attempts: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    /**
     * Get weekly quiz attempts for the last 6 weeks
     * Returns unique students who attempted quizzes per week
     */
    public List<Map<String, Object>> getWeeklyQuizAttempts() {
        log.info("Getting weekly quiz attempts for last 6 weeks");
        try {
            LocalDateTime sixWeeksAgo = LocalDateTime.now().minusWeeks(6);
            List<QuizAttemptEntity> attempts = quizAttemptRepository.findAll().stream()
                .filter(attempt -> attempt.getStartTime() != null && attempt.getStartTime().isAfter(sixWeeksAgo))
                .collect(Collectors.toList());
            
            // Group by week and count unique students
            Map<String, Set<Long>> weeklyUniqueStudents = new HashMap<>();
            Map<String, Integer> weeklyAttemptCounts = new HashMap<>();
            
            for (QuizAttemptEntity attempt : attempts) {
                LocalDateTime startTime = attempt.getStartTime();
                int year = startTime.getYear();
                int week = startTime.get(java.time.temporal.WeekFields.ISO.weekOfWeekBasedYear());
                String weekKey = String.format("%d-W%02d", year, week);
                
                weeklyUniqueStudents.computeIfAbsent(weekKey, k -> new HashSet<>()).add(attempt.getCandidateId());
                weeklyAttemptCounts.put(weekKey, weeklyAttemptCounts.getOrDefault(weekKey, 0) + 1);
            }
            
            // Generate last 6 weeks with data
            List<Map<String, Object>> result = new ArrayList<>();
            for (int i = 5; i >= 0; i--) {
                LocalDateTime date = LocalDateTime.now().minusWeeks(i);
                int year = date.getYear();
                int week = date.get(java.time.temporal.WeekFields.ISO.weekOfWeekBasedYear());
                String weekKey = String.format("%d-W%02d", year, week);
                
                Map<String, Object> weekData = new HashMap<>();
                weekData.put("week", weekKey);
                weekData.put("uniqueStudents", weeklyUniqueStudents.getOrDefault(weekKey, new HashSet<>()).size());
                weekData.put("attemptCount", weeklyAttemptCounts.getOrDefault(weekKey, 0));
                result.add(weekData);
            }
            
            log.info("Generated weekly quiz attempts data: {} weeks", result.size());
            return result;
                } catch (Exception e) {
            log.error("Error getting weekly quiz attempts: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    /**
     * Get peak hours quiz attempts
     * Returns quiz attempts grouped by 2-hour time slots
     */
    public List<Map<String, Object>> getPeakHoursQuizAttempts() {
        log.info("Getting peak hours quiz attempts");
        try {
            List<QuizAttemptEntity> attempts = quizAttemptRepository.findAll();
            
            // Define time slots (2-hour intervals)
            String[] timeSlots = {
                "6-8 AM", "8-10 AM", "10-12 PM", "12-2 PM",
                "2-4 PM", "4-6 PM", "6-8 PM", "8-10 PM"
            };
            
            Map<String, Integer> slotCounts = new HashMap<>();
            for (String slot : timeSlots) {
                slotCounts.put(slot, 0);
            }
            
            // Count attempts by time slot
            for (QuizAttemptEntity attempt : attempts) {
                if (attempt.getStartTime() != null) {
                    int hour = attempt.getStartTime().getHour();
                    String slot = getTimeSlot(hour);
                    slotCounts.put(slot, slotCounts.getOrDefault(slot, 0) + 1);
                }
            }
            
            // Convert to list format
            List<Map<String, Object>> result = new ArrayList<>();
            for (String slot : timeSlots) {
                Map<String, Object> slotData = new HashMap<>();
                slotData.put("slot", slot);
                slotData.put("count", slotCounts.getOrDefault(slot, 0));
                result.add(slotData);
            }
            
            log.info("Generated peak hours quiz attempts data: {} slots", result.size());
            return result;
        } catch (Exception e) {
            log.error("Error getting peak hours quiz attempts: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    /**
     * Helper method to get time slot from hour (0-23)
     */
    private String getTimeSlot(int hour) {
        if (hour >= 6 && hour < 8) return "6-8 AM";
        if (hour >= 8 && hour < 10) return "8-10 AM";
        if (hour >= 10 && hour < 12) return "10-12 PM";
        if (hour >= 12 && hour < 14) return "12-2 PM";
        if (hour >= 14 && hour < 16) return "2-4 PM";
        if (hour >= 16 && hour < 18) return "4-6 PM";
        if (hour >= 18 && hour < 20) return "6-8 PM";
        if (hour >= 20 && hour < 22) return "8-10 PM";
        // For hours outside defined slots, assign to nearest
        if (hour < 6) return "6-8 AM";
        return "8-10 PM";
    }
    
    /**
     * Get admin dashboard metadata (active quizzes, total candidates, average score, total violations)
     */
    public Map<String, Object> getAdminDashboardMetadata() {
        log.info("Getting admin dashboard metadata");
        try {
            // Get active and inactive quizzes count from quiz service
            Map<String, Long> quizCounts = serviceCommunicationService.getActiveInactiveQuizCounts();
            long activeQuizzes = quizCounts.getOrDefault("active", 0L);
            long inactiveQuizzes = quizCounts.getOrDefault("inactive", 0L);
            
            // Get total candidates count
            long totalCandidates = serviceCommunicationService.getTotalCandidatesCount();
            
            // Calculate average score from all attempts
            List<QuizAttemptEntity> allAttempts = quizAttemptRepository.findAll();
            double averageScore = allAttempts.stream()
                .filter(attempt -> attempt.getTotalScore() != null)
                .mapToDouble(attempt -> {
                    // Convert score out of 10 to percentage
                    return (attempt.getTotalScore() / 10.0) * 100.0;
                })
                .average()
                .orElse(0.0);
            
            // Get total violations count
            long totalViolations = quizViolationRepository.count();
            
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("activeQuizzes", activeQuizzes);
            metadata.put("inactiveQuizzes", inactiveQuizzes);
            metadata.put("totalCandidates", totalCandidates);
            metadata.put("averageScore", Math.round(averageScore * 100.0) / 100.0); // Round to 2 decimal places
            metadata.put("totalViolations", totalViolations);
            
            log.info("Admin dashboard metadata: {} active quizzes, {} inactive quizzes, {} candidates, {}% avg score, {} violations",
                    activeQuizzes, inactiveQuizzes, totalCandidates, averageScore, totalViolations);
            
            return metadata;
        } catch (Exception e) {
            log.error("Error getting admin dashboard metadata: {}", e.getMessage(), e);
            Map<String, Object> errorMetadata = new HashMap<>();
            errorMetadata.put("activeQuizzes", 0);
            errorMetadata.put("inactiveQuizzes", 0);
            errorMetadata.put("totalCandidates", 0);
            errorMetadata.put("averageScore", 0.0);
            errorMetadata.put("totalViolations", 0);
            return errorMetadata;
        }
    }
    
    /**
     * Get candidates with status (ACTIVE if has assigned quiz, INACTIVE otherwise) and latest score
     */
    public List<Map<String, Object>> getCandidatesWithStatus() {
        log.info("Getting candidates with status and scores");
        try {
            // Get all candidates from auth service
            List<Map<String, Object>> candidates = serviceCommunicationService.getAllCandidates();
            
            // Get all assignments from quiz service to check which candidates have active assignments
            Map<Long, Boolean> candidateHasAssignment = new HashMap<>();
            try {
                List<Map<String, Object>> allAssignments = serviceCommunicationService.getAllAssignments();
                for (Map<String, Object> assignment : allAssignments) {
                    Object candidateIdObj = assignment.get("candidateId");
                    if (candidateIdObj instanceof Number) {
                        Long candidateId = ((Number) candidateIdObj).longValue();
                        candidateHasAssignment.put(candidateId, true);
                    }
                }
            } catch (Exception e) {
                log.warn("Failed to get assignments from quiz service, using attempts as fallback: {}", e.getMessage());
                // Fallback: use attempts to determine active candidates
                List<QuizAttemptEntity> allAttempts = quizAttemptRepository.findAll();
                for (QuizAttemptEntity attempt : allAttempts) {
                    Long candidateId = attempt.getCandidateId();
                    candidateHasAssignment.put(candidateId, true);
                }
            }
            
            // Get latest scores from attempts
            Map<Long, Double> candidateLatestScores = new HashMap<>();
            Map<Long, LocalDateTime> candidateLatestScoreDates = new HashMap<>();
            
            List<QuizAttemptEntity> allAttempts = quizAttemptRepository.findAll();
            for (QuizAttemptEntity attempt : allAttempts) {
                Long candidateId = attempt.getCandidateId();
                
                // Get latest score from quiz_attempts.total_score (not from scores table)
                if (attempt.getTotalScore() != null && attempt.getEndTime() != null) {
                    LocalDateTime attemptEndTime = attempt.getEndTime();
                    LocalDateTime latestDate = candidateLatestScoreDates.get(candidateId);
                    
                    if (latestDate == null || attemptEndTime.isAfter(latestDate)) {
                        candidateLatestScores.put(candidateId, attempt.getTotalScore());
                        candidateLatestScoreDates.put(candidateId, attemptEndTime);
                    }
                }
            }
            
            // Build result list
            List<Map<String, Object>> result = new ArrayList<>();
            if (candidates == null || candidates.isEmpty()) {
                log.warn("No candidates returned from auth service");
                return result;
            }
            
            for (Map<String, Object> candidate : candidates) {
                if (candidate == null) {
                    continue;
                }
                
                Map<String, Object> candidateData = new HashMap<>();
                Object userIdObj = candidate.get("userId");
                Long candidateId = null;
                
                // Handle different possible field names
                if (userIdObj == null) {
                    userIdObj = candidate.get("id");
                }
                if (userIdObj == null) {
                    userIdObj = candidate.get("candidateId");
                }
                
                if (userIdObj instanceof Number) {
                    candidateId = ((Number) userIdObj).longValue();
                } else if (userIdObj != null) {
                    try {
                        candidateId = Long.parseLong(userIdObj.toString());
                    } catch (NumberFormatException e) {
                        log.warn("Could not parse candidate ID: {}", userIdObj);
                        continue;
                    }
                }
                
                if (candidateId != null) {
                    candidateData.put("id", candidateId);
                    candidateData.put("candidate_id", candidateId);
                    candidateData.put("userId", candidateId);
                    
                    // Get name - try different field names
                    Object nameObj = candidate.get("fullName");
                    if (nameObj == null) {
                        nameObj = candidate.get("name");
                    }
                    String name = nameObj != null ? nameObj.toString() : "Unknown";
                    candidateData.put("name", name);
                    candidateData.put("fullName", name);
                    
                    // Get email
                    Object emailObj = candidate.get("email");
                    String email = emailObj != null ? emailObj.toString() : "";
                    candidateData.put("email", email);
                    
                    // Status: ACTIVE if has assignment, INACTIVE otherwise
                    boolean hasAssignment = candidateHasAssignment.containsKey(candidateId);
                    candidateData.put("status", hasAssignment ? "ACTIVE" : "INACTIVE");
                    
                    // Latest score from quiz_attempts.total_score
                    // Calculate percentage: (totalScore / 10) * 100
                    Double latestScore = candidateLatestScores.get(candidateId);
                    if (latestScore != null) {
                        // Score is out of 10, convert to percentage
                        double percentage = (latestScore / 10.0) * 100.0;
                        candidateData.put("score", Math.round(percentage * 100.0) / 100.0);
                    } else {
                        candidateData.put("score", null);
                    }
                    
                    result.add(candidateData);
                } else {
                    log.warn("Skipping candidate with null or invalid ID: {}", candidate);
                }
            }
            
            log.info("Retrieved {} candidates with status", result.size());
            return result;
        } catch (Exception e) {
            log.error("Error getting candidates with status: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    /**
     * Get category performance for pie chart (average score per category)
     */
    public List<Map<String, Object>> getCategoryPerformance() {
        log.info("Getting category performance");
        try {
            // Get all scores with their quiz IDs
            List<Score> allScores = scoreRepository.findAll();
            
            // Group scores by category
            Map<String, List<Double>> categoryScores = new HashMap<>();
            
            for (Score score : allScores) {
                try {
                    // Get quizId from attemptId
                    Long attemptId = score.getAttemptId();
                    if (attemptId != null) {
                        Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
                        if (attemptOpt.isPresent()) {
                            QuizAttemptEntity attempt = attemptOpt.get();
                            Long assignmentId = attempt.getAssignmentId();
                            
                            if (assignmentId != null) {
                                // Get assignment to find quizId
                                Map<String, Object> assignment = serviceCommunicationService.getAssignmentById(assignmentId);
                                if (assignment != null) {
                                    Object quizIdObj = assignment.get("quizId");
                                    Long quizId = null;
                                    if (quizIdObj instanceof Number) {
                                        quizId = ((Number) quizIdObj).longValue();
                                    }
                                    
                                    if (quizId != null) {
                                        Map<String, Object> quizDetails = serviceCommunicationService.getQuizDetails(quizId);
                                        if (quizDetails != null) {
                                            Object categoryObj = quizDetails.get("category");
                                            String categoryName = "Unknown";
                                            if (categoryObj != null) {
                                                if (categoryObj instanceof Map) {
                                                    categoryName = (String) ((Map<?, ?>) categoryObj).get("categoryName");
                                                } else {
                                                    categoryName = categoryObj.toString();
                                                }
                                            }
                                            
                                            // Convert Float to Double
                                            Float scoreValue = score.getScore();
                                            if (scoreValue != null) {
                                                categoryScores.computeIfAbsent(categoryName, k -> new ArrayList<>()).add(scoreValue.doubleValue());
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not get category for score {}: {}", score.getScoreId(), e.getMessage());
                }
            }
            
            // Calculate average score per category
            List<Map<String, Object>> result = new ArrayList<>();
            for (Map.Entry<String, List<Double>> entry : categoryScores.entrySet()) {
                String categoryName = entry.getKey();
                List<Double> scores = entry.getValue();
                
                double averageScore = scores.stream()
                    .mapToDouble(Double::doubleValue)
                    .average()
                    .orElse(0.0);
                
                Map<String, Object> categoryData = new HashMap<>();
                categoryData.put("category", categoryName);
                categoryData.put("averageScore", Math.round(averageScore * 100.0) / 100.0);
                categoryData.put("attemptCount", scores.size());
                
                result.add(categoryData);
            }
            
            // Sort by average score descending
            result.sort((a, b) -> {
                Double scoreA = (Double) a.get("averageScore");
                Double scoreB = (Double) b.get("averageScore");
                return Double.compare(scoreB != null ? scoreB : 0.0, scoreA != null ? scoreA : 0.0);
            });
            
            log.info("Retrieved category performance for {} categories", result.size());
            return result;
        } catch (Exception e) {
            log.error("Error getting category performance: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
    
    /**
     * Get violation distribution for pie chart
     * Returns count of violations grouped by violation type
     */
    public List<Map<String, Object>> getViolationDistribution() {
        log.info("Getting violation distribution");
        try {
            // Get all violations from database
            List<com.testmian.quiz_app.entity.QuizViolation> allViolations = quizViolationRepository.findAll();
            
            // Group violations by violation type
            Map<Long, Integer> violationCountByType = new HashMap<>();
            Map<Long, String> violationTypeNames = new HashMap<>();
            
            for (com.testmian.quiz_app.entity.QuizViolation violation : allViolations) {
                Long violationTypeId = violation.getViolationTypeId();
                if (violationTypeId != null) {
                    violationCountByType.put(violationTypeId, 
                        violationCountByType.getOrDefault(violationTypeId, 0) + 1);
                    
                    // Get violation type name (cache it)
                    if (!violationTypeNames.containsKey(violationTypeId)) {
                        try {
                            Optional<PolicyViolationType> violationTypeOpt = 
                                policyViolationTypeRepository.findById(violationTypeId.intValue());
                            if (violationTypeOpt.isPresent()) {
                                PolicyViolationType violationType = violationTypeOpt.get();
                                String displayName = violationType.getDisplayName();
                                violationTypeNames.put(violationTypeId, 
                                    displayName != null ? displayName : violationType.getViolationKey());
                            } else {
                                violationTypeNames.put(violationTypeId, "Unknown");
                            }
                        } catch (Exception e) {
                            log.warn("Could not get violation type name for type {}: {}", violationTypeId, e.getMessage());
                            violationTypeNames.put(violationTypeId, "Unknown");
                        }
                    }
                }
            }
            
            // Build result list
            List<Map<String, Object>> result = new ArrayList<>();
            for (Map.Entry<Long, Integer> entry : violationCountByType.entrySet()) {
                Map<String, Object> violationData = new HashMap<>();
                violationData.put("violationTypeId", entry.getKey());
                violationData.put("violationType", violationTypeNames.getOrDefault(entry.getKey(), "Unknown"));
                violationData.put("count", entry.getValue());
                result.add(violationData);
            }
            
            // Sort by count descending
            result.sort((a, b) -> {
                Integer countA = (Integer) a.get("count");
                Integer countB = (Integer) b.get("count");
                return Integer.compare(countB != null ? countB : 0, countA != null ? countA : 0);
            });
            
            log.info("Retrieved violation distribution for {} violation types", result.size());
            return result;
        } catch (Exception e) {
            log.error("Error getting violation distribution: {}", e.getMessage(), e);
            return new ArrayList<>();
        }
    }
}