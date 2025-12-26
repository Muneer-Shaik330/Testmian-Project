package com.example.quiz.controller;

import com.example.quiz.dto.QuizQuestionDTO;
import com.example.quiz.service.QuizQuestionService;
import com.example.quiz.util.JwtUtil;
import lombok.RequiredArgsConstructor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.stream.Collectors;
import com.example.quiz.entity.QuizQuestion;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
public class QuizQuestionController {
    private static final Logger log = LoggerFactory.getLogger(QuizQuestionController.class);

    private final QuizQuestionService quizQuestionService;
    private final JwtUtil jwtUtil;
    private final RestTemplate restTemplate;


    public QuizQuestionController(QuizQuestionService quizQuestionService, JwtUtil jwtUtil, RestTemplate restTemplate) {
        this.quizQuestionService = quizQuestionService;
        this.jwtUtil = jwtUtil;
        this.restTemplate = restTemplate;
    }
    
    @Value("${app.services.auth-url:http://localhost:8081}")
    private String authServiceUrl;

    private String extractTokenFromHeader(String authorizationHeader) {
        if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            return authorizationHeader.substring(7);
        }
        return null;
    }

    private Long getUserIdFromToken(String authorizationHeader) {
        String token = extractTokenFromHeader(authorizationHeader);
        if (token != null) {
            return jwtUtil.getUserIdFromToken(token);
        }
        return null;
    }

    @GetMapping("/{quizId}/questions")
    public ResponseEntity<List<Map<String, Object>>> getQuizQuestions(@PathVariable Integer quizId) {
        try {
            // Get quiz-question associations
            List<QuizQuestion> quizQuestions = quizQuestionService.findAllActive().stream()
                    .filter(qq -> qq.getQuiz().getQuizId().equals(quizId.longValue()))
                    .collect(Collectors.toList());
            
            if (quizQuestions.isEmpty()) {
                return ResponseEntity.ok(Collections.emptyList());
            }
            
            // Extract question IDs
            List<Long> questionIds = quizQuestions.stream()
                    .map(QuizQuestion::getQuestionId)
                    .filter(id -> id != null)
                    .collect(Collectors.toList());
            
            if (questionIds.isEmpty()) {
                return ResponseEntity.ok(Collections.emptyList());
            }
            
            // Use batch endpoint to fetch all questions at once (no auth required)
            List<Map<String, Object>> questionsWithDetails = new ArrayList<>();
            
            try {
                String batchUrl = authServiceUrl + "/api/questions/batch";
                ResponseEntity<List> batchResponse = restTemplate.postForEntity(batchUrl, questionIds, List.class);
                
                if (batchResponse.getStatusCode().is2xxSuccessful() && batchResponse.getBody() != null) {
                    List<Map<String, Object>> questions = batchResponse.getBody();
                    
                    // Fetch options for each question and combine data
                    for (Map<String, Object> questionData : questions) {
                        try {
                            Object questionIdObj = questionData.get("questionId");
                            Long questionId = null;
                            
                            if (questionIdObj instanceof Integer) {
                                questionId = ((Integer) questionIdObj).longValue();
                            } else if (questionIdObj instanceof Long) {
                                questionId = (Long) questionIdObj;
                            } else if (questionIdObj instanceof Number) {
                                questionId = ((Number) questionIdObj).longValue();
                            }
                            
                            if (questionId == null) {
                                continue;
                            }
                            
                            // Make questionId final for use in lambda
                            final Long finalQuestionId = questionId;
                            
                            // Fetch options for this question
                            String optionsUrl = authServiceUrl + "/api/questions/" + finalQuestionId + "/options";
                            ResponseEntity<List> optionsResponse = restTemplate.getForEntity(optionsUrl, List.class);
                            
                            List<Map<String, Object>> options = new ArrayList<>();
                            if (optionsResponse.getStatusCode().is2xxSuccessful() && optionsResponse.getBody() != null) {
                                options = optionsResponse.getBody();
                            }
                            
                            // Find the corresponding quiz question for marks
                            QuizQuestion quizQuestion = quizQuestions.stream()
                                    .filter(qq -> qq.getQuestionId().equals(finalQuestionId))
                                    .findFirst()
                                    .orElse(null);
                            
                            // Extract category, difficulty, questionType info
                            Map<String, Object> category = (Map<String, Object>) questionData.get("category");
                            Map<String, Object> difficulty = (Map<String, Object>) questionData.get("difficulty");
                            Map<String, Object> questionType = (Map<String, Object>) questionData.get("questionType");
                            
                            // Combine quiz question data with full question details
                            Map<String, Object> combined = new HashMap<>();
                            combined.put("id", quizQuestion != null ? quizQuestion.getId() : null);
                            combined.put("quizId", quizId);
                            combined.put("questionId", finalQuestionId);
                            combined.put("marks", quizQuestion != null ? quizQuestion.getMarks() : 1.0f);
                            combined.put("questionText", questionData.get("questionText"));
                            combined.put("category", category);
                            combined.put("categoryName", category != null ? category.get("categoryName") : null);
                            combined.put("difficulty", difficulty);
                            combined.put("difficultyName", difficulty != null ? difficulty.get("displayName") : null);
                            combined.put("questionType", questionType);
                            combined.put("typeName", questionType != null ? questionType.get("displayName") : null);
                            combined.put("options", options);
                            
                            questionsWithDetails.add(combined);
                        } catch (Exception e) {
                            // Skip this question if there's an error processing it
                            continue;
                        }
                    }
                }
            } catch (Exception e) {
                // If batch fetch fails, return empty list
                return ResponseEntity.ok(Collections.emptyList());
            }
            
            return ResponseEntity.ok(questionsWithDetails);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    @PostMapping("/{quizId}/questions")
    public ResponseEntity<QuizQuestionDTO> addQuestionToQuiz(@PathVariable Integer quizId,
                                                           @RequestBody QuizQuestionDTO quizQuestionDTO,
                                                           @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        
        quizQuestionDTO.setQuizId(quizId);
        QuizQuestion quizQuestion = quizQuestionService.create(quizQuestionDTO);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toDTO(quizQuestion));
    }

    @PutMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<QuizQuestionDTO> updateQuizQuestion(@PathVariable Integer quizId,
                                                            @PathVariable Integer questionId,
                                                            @RequestBody QuizQuestionDTO quizQuestionDTO,
                                                            @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        
        quizQuestionDTO.setQuizId(quizId);
        QuizQuestion quizQuestion = quizQuestionService.update(questionId, quizQuestionDTO);
        return ResponseEntity.ok(toDTO(quizQuestion));
    }

    @DeleteMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<Void> removeQuestionFromQuiz(@PathVariable Integer quizId,
                                                     @PathVariable Integer questionId,
                                                     @RequestHeader("Authorization") String authorizationHeader) {
        Long userId = getUserIdFromToken(authorizationHeader);
        if (userId == null) {
            throw new RuntimeException("Invalid or missing JWT token");
        }
        // Use the correct method that finds by quizId and questionId
        quizQuestionService.softDeleteByQuizAndQuestion(quizId, questionId, userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{quizId}/questions/{questionId}")
    public ResponseEntity<QuizQuestionDTO> getQuizQuestionById(@PathVariable Integer quizId,
                                                             @PathVariable Integer questionId) {
        QuizQuestion quizQuestion = quizQuestionService.findActiveById(questionId);
        return ResponseEntity.ok(toDTO(quizQuestion));
    }

    @PostMapping("/{quizId}/questions/{questionId}/restore")
    public ResponseEntity<QuizQuestionDTO> restoreQuizQuestion(@PathVariable Integer questionId) {
        QuizQuestion quizQuestion = quizQuestionService.restore(questionId);
        return ResponseEntity.ok(toDTO(quizQuestion));
    }


    private QuizQuestionDTO toDTO(QuizQuestion quizQuestion) {
        QuizQuestionDTO dto = new QuizQuestionDTO();
        dto.setId(Math.toIntExact(quizQuestion.getId()));
        dto.setQuizId(Math.toIntExact(quizQuestion.getQuiz().getQuizId()));
        dto.setQuestionId(Math.toIntExact(quizQuestion.getQuestionId()));
        dto.setMarks(quizQuestion.getMarks());
        return dto;
    }
}