package com.testmian.quiz_app.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestParam;

import com.testmian.quiz_app.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {
    
    private static final Logger log = LoggerFactory.getLogger(AnalyticsController.class);

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping("/dashboard-overview")
    public ResponseEntity<Map<String, Object>> getDashboardOverview() {
        try {
            Map<String, Object> overview = analyticsService.getDashboardOverview();
            return ResponseEntity.ok(overview);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get latest test records for analytics dashboard
     */
    @GetMapping("/latest-test-records")
    public ResponseEntity<List<Map<String, Object>>> getLatestTestRecords() {
        try {
            List<Map<String, Object>> records = analyticsService.getLatestTestRecords();
            return ResponseEntity.ok(records);
        } catch (Exception e) {
            log.error("Failed to get latest test records: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get question analysis with correct answer percentage, difficulty, and average time spent
     * @param quizId Optional quiz ID to filter questions by specific quiz
     * @return Question analysis data
     */
    @GetMapping("/question-analysis")
    public ResponseEntity<Map<String, Object>> getQuestionAnalysis(
            @RequestParam(required = false) Integer quizId) {
        try {
            Map<String, Object> analysis = analyticsService.getQuestionAnalysis(quizId);
            return ResponseEntity.ok(analysis);
        } catch (Exception e) {
            log.error("Failed to get question analysis: {}", e.getMessage(), e);
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("questions", new ArrayList<>());
            errorResponse.put("totalQuestions", 0);
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
    
    /**
     * Get daily quiz attempts for the last 7 days
     * Returns unique students who attempted quizzes per day
     * @return List of daily attempt data
     */
    @GetMapping("/quiz-attempts/daily")
    public ResponseEntity<List<Map<String, Object>>> getDailyQuizAttempts() {
        try {
            List<Map<String, Object>> dailyData = analyticsService.getDailyQuizAttempts();
            return ResponseEntity.ok(dailyData);
        } catch (Exception e) {
            log.error("Failed to get daily quiz attempts: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get weekly quiz attempts for the last 6 weeks
     * Returns unique students who attempted quizzes per week
     * @return List of weekly attempt data
     */
    @GetMapping("/quiz-attempts/weekly")
    public ResponseEntity<List<Map<String, Object>>> getWeeklyQuizAttempts() {
        try {
            List<Map<String, Object>> weeklyData = analyticsService.getWeeklyQuizAttempts();
            return ResponseEntity.ok(weeklyData);
        } catch (Exception e) {
            log.error("Failed to get weekly quiz attempts: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get peak hours quiz attempts
     * Returns quiz attempts grouped by 2-hour time slots
     * @return List of peak hours data
     */
    @GetMapping("/quiz-attempts/peak-hours")
    public ResponseEntity<List<Map<String, Object>>> getPeakHoursQuizAttempts() {
        try {
            List<Map<String, Object>> peakHoursData = analyticsService.getPeakHoursQuizAttempts();
            return ResponseEntity.ok(peakHoursData);
        } catch (Exception e) {
            log.error("Failed to get peak hours quiz attempts: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get admin dashboard metadata (active quizzes, total candidates, average score, total violations)
     * @return Dashboard metadata
     */
    @GetMapping("/admin-dashboard-metadata")
    public ResponseEntity<Map<String, Object>> getAdminDashboardMetadata() {
        try {
            Map<String, Object> metadata = analyticsService.getAdminDashboardMetadata();
            return ResponseEntity.ok(metadata);
        } catch (Exception e) {
            log.error("Failed to get admin dashboard metadata: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new HashMap<>());
        }
    }
    
    /**
     * Get candidates with status (ACTIVE/INACTIVE) and latest score
     * @return List of candidates with status and scores
     */
    @GetMapping("/candidates-with-status")
    public ResponseEntity<List<Map<String, Object>>> getCandidatesWithStatus() {
        try {
            List<Map<String, Object>> candidates = analyticsService.getCandidatesWithStatus();
            return ResponseEntity.ok(candidates);
        } catch (Exception e) {
            log.error("Failed to get candidates with status: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get category performance for pie chart
     * @return List of category performance data
     */
    @GetMapping("/category-performance")
    public ResponseEntity<List<Map<String, Object>>> getCategoryPerformance() {
        try {
            List<Map<String, Object>> categoryData = analyticsService.getCategoryPerformance();
            return ResponseEntity.ok(categoryData);
        } catch (Exception e) {
            log.error("Failed to get category performance: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
    }
    
    /**
     * Get violation distribution for pie chart
     * Returns count of violations grouped by violation type
     * @return List of violation distribution data
     */
    @GetMapping("/violations/distribution")
    public ResponseEntity<List<Map<String, Object>>> getViolationDistribution() {
        try {
            List<Map<String, Object>> violationData = analyticsService.getViolationDistribution();
            return ResponseEntity.ok(violationData);
        } catch (Exception e) {
            log.error("Failed to get violation distribution: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body(new ArrayList<>());
        }
   }
}