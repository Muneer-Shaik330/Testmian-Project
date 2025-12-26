package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.entity.QuizPolicy;
import com.testmian.quiz_app.service.QuizPolicyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/quiz-policies")
public class QuizPolicyController {

    private final QuizPolicyService quizPolicyService;
    
    public QuizPolicyController(QuizPolicyService quizPolicyService) {
        this.quizPolicyService = quizPolicyService;
    }

    /**
     * Get quiz policy by quiz ID
     */
    @GetMapping("/quiz/{quizId}")
    public ResponseEntity<?> getPolicyByQuizId(@PathVariable Long quizId) {
        try {
            return quizPolicyService.getPolicyByQuizId(quizId)
                .map(policy -> ResponseEntity.ok(Map.of(
                    "message", "Policy found",
                    "policy", policy
                )))
                .orElse(ResponseEntity.ok(new HashMap<>() {{
                    put("message", "No policy found for this quiz");
                    put("policy", null);
                }}));
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage() != null ? e.getMessage() : "Unknown error occurred");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Create a new quiz policy
     */
    @PostMapping
    public ResponseEntity<?> createPolicy(@RequestBody Map<String, Object> request) {
        try {
            Long quizId = request.get("quizId") != null ?
                Long.valueOf(request.get("quizId").toString()) : null;
            Integer maxWarnings = request.get("maxWarnings") != null ?
                Integer.valueOf(request.get("maxWarnings").toString()) : null;
            Boolean allowBacktracking = request.get("allowBacktracking") != null ?
                (Boolean) request.get("allowBacktracking") : null;
            Long createdBy = request.get("createdBy") != null ?
                Long.valueOf(request.get("createdBy").toString()) : null;

            if (quizId == null) {
                Map<String, Object> errorResponse = new HashMap<>();
                errorResponse.put("error", "Quiz ID is required");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            QuizPolicy policy = quizPolicyService.createPolicy(quizId, maxWarnings, allowBacktracking, createdBy);

            return ResponseEntity.ok(Map.of(
                "message", "Quiz policy created successfully",
                "policy", policy
            ));

        } catch (IllegalStateException e) {
            // Policy already exists - return error
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage() != null ? e.getMessage() : "Unknown error occurred");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Update quiz policy by quiz ID
     */
    @PutMapping("/quiz/{quizId}")
    public ResponseEntity<?> updatePolicy(@PathVariable Long quizId, @RequestBody Map<String, Object> request) {
        try {
            Integer maxWarnings = request.get("maxWarnings") != null ?
                Integer.valueOf((Integer) request.get("maxWarnings")) : null;
            Boolean allowBacktracking = request.get("allowBacktracking") != null ?
                (Boolean) request.get("allowBacktracking") : null;

            QuizPolicy policy = quizPolicyService.updatePolicy(quizId, maxWarnings, allowBacktracking);

            if (policy == null) {
                return ResponseEntity.ok(new HashMap<>() {{
                    put("message", "No policy found for this quiz");
                    put("policy", null);
                }});
            }

            return ResponseEntity.ok(Map.of(
                "message", "Quiz policy updated successfully",
                "policy", policy
            ));

        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage() != null ? e.getMessage() : "Unknown error occurred");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }


    /**
     * Check if policy exists for quiz
     */
    @GetMapping("/exists/{quizId}")
    public ResponseEntity<?> policyExists(@PathVariable Long quizId) {
        try {
            boolean exists = quizPolicyService.policyExists(quizId);
            return ResponseEntity.ok(Map.of(
                "quizId", quizId,
                "policyExists", exists
            ));
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", e.getMessage() != null ? e.getMessage() : "Unknown error occurred");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

}