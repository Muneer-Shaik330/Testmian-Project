package com.testmian.quiz_app.controller;

// import com.testmian.quiz_app.service.QuizTimerService;
// import org.springframework.web.bind.annotation.GetMapping;
// import org.springframework.web.bind.annotation.RequestMapping;
// import org.springframework.web.bind.annotation.PathVariable;
// import org.springframework.web.bind.annotation.PostMapping;
// import org.springframework.web.bind.annotation.RequestParam;
// import org.springframework.web.bind.annotation.RestController;
// import org.springframework.http.ResponseEntity;
// import org.springframework.web.bind.annotation.RequestBody;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.ResponseEntity;

import com.testmian.quiz_app.service.QuizTimerService;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/quiz-timer")
// @RequiredArgsConstructor
public class QuizTimerController {

    @Autowired
    private QuizTimerService quizTimerService;

    @GetMapping("/{attemptId}/remaining")
    public ResponseEntity<Map<String, Object>> getRemainingTime(@PathVariable Long attemptId) {
        try {
            long remainingSeconds = quizTimerService.getRemainingTimeSeconds(attemptId);
            long elapsedSeconds = quizTimerService.getElapsedTimeSeconds(attemptId);
            boolean hasTimedOut = quizTimerService.hasTimedOut(attemptId);
            
            Map<String, Object> timerStatus = quizTimerService.getTimerStatus(attemptId);
            Integer totalMinutes = (Integer) timerStatus.get("totalMinutes");
            if (totalMinutes == null) totalMinutes = 30;
            
            Map<String, Object> response = new HashMap<>();
            response.put("attemptId", attemptId);
            response.put("remainingSeconds", remainingSeconds);
            response.put("remainingMinutes", remainingSeconds / 60);
            response.put("elapsedSeconds", elapsedSeconds);
            response.put("elapsedMinutes", elapsedSeconds / 60);
            response.put("totalSeconds", totalMinutes * 60L);
            response.put("totalMinutes", totalMinutes);
            response.put("hasTimedOut", hasTimedOut);
            response.put("status", hasTimedOut ? "EXPIRED" : "ACTIVE");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to get remaining time: " + e.getMessage()));
        }
    }

}