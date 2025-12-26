package com.testmian.quiz_app.service;

import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.repository.QuizAttemptRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.HashMap;
import java.util.Optional;

@Service
public class QuizTimerService {

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;
    
    @Autowired
    private ServiceCommunicationService serviceCommunicationService;

    private static final Logger log = LoggerFactory.getLogger(QuizTimerService.class);


    public long getRemainingTimeSeconds(Long attemptId) {
        log.info("QuizTimerService.getRemainingTimeSeconds() - Getting remaining time for attempt: {}", attemptId);
        
        try {
            Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
            if (attemptOpt.isEmpty()) {
                log.warn("Attempt not found: {}", attemptId);
                return 0;
            }
            
            QuizAttemptEntity attempt = attemptOpt.get();
            
            // Check if already ended
            if (attempt.getEndTime() != null) {
                log.info("Attempt {} already ended", attemptId);
                return 0;
            }
            
            LocalDateTime startTime = attempt.getStartTime();
            if (startTime == null) {
                log.warn("Start time is null for attempt: {}", attemptId);
                return 0;
            }
            
            // Get quiz duration from assignment
            Map<String, Object> assignment = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
            if (assignment == null) {
                log.warn("Assignment not found for attempt: {}", attemptId);
                return 0;
            }
            
            // Try multiple field names for duration
            Integer durationMinutes = null;
            Object durationObj = assignment.get("durationMinutes");
            if (durationObj != null) {
                if (durationObj instanceof Integer) {
                    durationMinutes = (Integer) durationObj;
                } else if (durationObj instanceof Number) {
                    durationMinutes = ((Number) durationObj).intValue();
                } else if (durationObj instanceof String) {
                    try {
                        durationMinutes = Integer.parseInt((String) durationObj);
                    } catch (NumberFormatException e) {
                        log.warn("Could not parse durationMinutes as integer: {}", durationObj);
                    }
                }
            }
            
            // If still null, try alternative field names
            if (durationMinutes == null) {
                Object durationAlt = assignment.get("duration");
                if (durationAlt != null) {
                    if (durationAlt instanceof Integer) {
                        durationMinutes = (Integer) durationAlt;
                    } else if (durationAlt instanceof Number) {
                        durationMinutes = ((Number) durationAlt).intValue();
                    }
                }
            }
            
            // If still null, try to get from quiz details
            if (durationMinutes == null || durationMinutes <= 0) {
                try {
                    Object quizIdObj = assignment.get("quizId");
                    if (quizIdObj != null) {
                        Long quizId = quizIdObj instanceof Long ? (Long) quizIdObj : 
                                     quizIdObj instanceof Integer ? ((Integer) quizIdObj).longValue() :
                                     ((Number) quizIdObj).longValue();
                        Map<String, Object> quizDetails = serviceCommunicationService.getQuizDetails(quizId);
                        if (quizDetails != null) {
                            Object quizDurationObj = quizDetails.get("durationMinutes");
                            if (quizDurationObj != null) {
                                if (quizDurationObj instanceof Integer) {
                                    durationMinutes = (Integer) quizDurationObj;
                                } else if (quizDurationObj instanceof Number) {
                                    durationMinutes = ((Number) quizDurationObj).intValue();
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    log.warn("Could not fetch quiz details for duration: {}", e.getMessage());
                }
            }
            
            if (durationMinutes == null || durationMinutes <= 0) {
                log.error("Invalid or missing duration for assignment: {}. Assignment data: {}", 
                    attempt.getAssignmentId(), assignment);
                // Don't default to 30 - return 0 to indicate error
                return 0;
            }
            
            log.info("Using duration {} minutes for attempt {}", durationMinutes, attemptId);
            
            LocalDateTime now = LocalDateTime.now();
            long elapsedSeconds = ChronoUnit.SECONDS.between(startTime, now);
            long totalSeconds = durationMinutes * 60L;
            long remainingSeconds = totalSeconds - elapsedSeconds;
            
            log.debug("Attempt {}: elapsed={}s, total={}s, remaining={}s", attemptId, elapsedSeconds, totalSeconds, remainingSeconds);
            
            return Math.max(0, remainingSeconds);
        } catch (Exception e) {
            log.error("Error calculating remaining time for attempt {}: {}", attemptId, e.getMessage(), e);
            return 0;
        }
    }

    public long getRemainingTimeMinutes(Long attemptId) {
        return getRemainingTimeSeconds(attemptId) / 60;
    }

    public long getElapsedTimeSeconds(Long attemptId) {
        log.info("QuizTimerService.getElapsedTimeSeconds() - Getting elapsed time for attempt: {}", attemptId);
        
        try {
            Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
            if (attemptOpt.isEmpty()) {
                return 0;
            }
            
            QuizAttemptEntity attempt = attemptOpt.get();
            LocalDateTime startTime = attempt.getStartTime();
            if (startTime == null) {
                return 0;
            }
            
            LocalDateTime now = LocalDateTime.now();
            return ChronoUnit.SECONDS.between(startTime, now);
        } catch (Exception e) {
            log.error("Error calculating elapsed time for attempt {}: {}", attemptId, e.getMessage(), e);
            return 0;
        }
    }

    public long getElapsedTimeMinutes(Long attemptId) {
        return getElapsedTimeSeconds(attemptId) / 60;
    }

    public boolean hasTimedOut(Long attemptId) {
        log.info("QuizTimerService.hasTimedOut() - Checking if attempt has timed out: {}", attemptId);
        return getRemainingTimeSeconds(attemptId) <= 0;
    }

    // Additional timer-related methods
    public Map<String, Object> getTimerStatus(Long attemptId) {
        log.info("QuizTimerService.getTimerStatus() - Getting timer status for attempt: {}", attemptId);
        
        try {
            Optional<QuizAttemptEntity> attemptOpt = quizAttemptRepository.findById(attemptId);
            if (attemptOpt.isEmpty()) {
                throw new RuntimeException("Attempt not found: " + attemptId);
            }
            
            QuizAttemptEntity attempt = attemptOpt.get();
            
            // Get quiz duration from assignment
            Map<String, Object> assignment = serviceCommunicationService.getAssignmentById(attempt.getAssignmentId());
            Integer durationMinutes = null;
            
            if (assignment != null) {
                Object durationObj = assignment.get("durationMinutes");
                if (durationObj != null) {
                    if (durationObj instanceof Integer) {
                        durationMinutes = (Integer) durationObj;
                    } else if (durationObj instanceof Number) {
                        durationMinutes = ((Number) durationObj).intValue();
                    }
                }
                
                // Try alternative field names
                if (durationMinutes == null) {
                    Object durationAlt = assignment.get("duration");
                    if (durationAlt != null && durationAlt instanceof Number) {
                        durationMinutes = ((Number) durationAlt).intValue();
                    }
                }
                
                // If still null, try to get from quiz details
                if (durationMinutes == null || durationMinutes <= 0) {
                    try {
                        Object quizIdObj = assignment.get("quizId");
                        if (quizIdObj != null) {
                            Long quizId = quizIdObj instanceof Long ? (Long) quizIdObj : 
                                         quizIdObj instanceof Integer ? ((Integer) quizIdObj).longValue() :
                                         ((Number) quizIdObj).longValue();
                            Map<String, Object> quizDetails = serviceCommunicationService.getQuizDetails(quizId);
                            if (quizDetails != null) {
                                Object quizDurationObj = quizDetails.get("durationMinutes");
                                if (quizDurationObj != null && quizDurationObj instanceof Number) {
                                    durationMinutes = ((Number) quizDurationObj).intValue();
                                }
                            }
                        }
                    } catch (Exception e) {
                        log.warn("Could not fetch quiz details for duration: {}", e.getMessage());
                    }
                }
            }
            
            if (durationMinutes == null || durationMinutes <= 0) {
                log.error("Invalid or missing duration for attempt: {}. Assignment: {}", attemptId, assignment);
                durationMinutes = 30; // Default fallback only if all else fails
            }
            
            long remainingSeconds = getRemainingTimeSeconds(attemptId);
            long elapsedSeconds = getElapsedTimeSeconds(attemptId);
            long totalSeconds = durationMinutes * 60L;
            boolean timedOut = remainingSeconds <= 0;
            
            Map<String, Object> status = new HashMap<>();
            status.put("attemptId", attemptId);
            status.put("startTime", attempt.getStartTime() != null ? attempt.getStartTime().toString() : null);
            status.put("endTime", attempt.getEndTime() != null ? attempt.getEndTime().toString() : null);
            status.put("elapsedSeconds", elapsedSeconds);
            status.put("elapsedMinutes", elapsedSeconds / 60);
            status.put("remainingSeconds", remainingSeconds);
            status.put("remainingMinutes", remainingSeconds / 60);
            status.put("totalSeconds", totalSeconds);
            status.put("totalMinutes", durationMinutes);
            status.put("hasTimedOut", timedOut);
            status.put("timePercentage", totalSeconds > 0 ? (elapsedSeconds * 100.0 / totalSeconds) : 0);
            status.put("lastActivity", LocalDateTime.now().toString());
            
            return status;
        } catch (Exception e) {
            log.error("Error getting timer status for attempt {}: {}", attemptId, e.getMessage(), e);
            Map<String, Object> errorStatus = new HashMap<>();
            errorStatus.put("attemptId", attemptId);
            errorStatus.put("hasTimedOut", true);
            errorStatus.put("remainingSeconds", 0);
            errorStatus.put("error", e.getMessage());
            return errorStatus;
        }
    }

}