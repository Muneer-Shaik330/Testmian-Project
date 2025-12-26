package com.testmian.quiz_app.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.testmian.quiz_app.entity.QuizPolicy;
import com.testmian.quiz_app.service.QuizPolicyService;
import com.testmian.quiz_app.config.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.*;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = QuizPolicyController.class)
@AutoConfigureMockMvc(addFilters = false)
class QuizPolicyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private QuizPolicyService quizPolicyService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private QuizPolicy mockPolicy;

    @BeforeEach
    void setUp() {
        mockPolicy = new QuizPolicy();
        mockPolicy.setPolicyId(1L);
        mockPolicy.setQuizId(1L);
        mockPolicy.setMaxWarningsBeforeAutoSubmit(3);
        mockPolicy.setAllowBacktracking(true);
    }

    @Test
    void testGetPolicyByQuizId_Success() throws Exception {
        when(quizPolicyService.getPolicyByQuizId(anyLong()))
                .thenReturn(Optional.of(mockPolicy));

        mockMvc.perform(get("/api/quiz-policies/quiz/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Policy found"))
                .andExpect(jsonPath("$.policy.quizId").value(1L))
                .andExpect(jsonPath("$.policy.maxWarningsBeforeAutoSubmit").value(3))
                .andExpect(jsonPath("$.policy.allowBacktracking").value(true));
    }

    @Test
    void testGetPolicyByQuizId_NotFound() throws Exception {
        when(quizPolicyService.getPolicyByQuizId(anyLong()))
                .thenReturn(Optional.empty());

        mockMvc.perform(get("/api/quiz-policies/quiz/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("No policy found for this quiz"))
                .andExpect(jsonPath("$.policy").isEmpty());
    }

    @Test
    void testGetPolicyByQuizId_Error() throws Exception {
        when(quizPolicyService.getPolicyByQuizId(anyLong()))
                .thenThrow(new RuntimeException("Database error"));

        mockMvc.perform(get("/api/quiz-policies/quiz/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testUpdatePolicy_Success() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("maxWarnings", 5);
        request.put("allowBacktracking", false);

        QuizPolicy updatedPolicy = new QuizPolicy();
        updatedPolicy.setPolicyId(1L);
        updatedPolicy.setQuizId(1L);
        updatedPolicy.setMaxWarningsBeforeAutoSubmit(5);
        updatedPolicy.setAllowBacktracking(false);

        when(quizPolicyService.updatePolicy(anyLong(), anyInt(), anyBoolean()))
                .thenReturn(updatedPolicy);

        mockMvc.perform(put("/api/quiz-policies/quiz/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Quiz policy updated successfully"))
                .andExpect(jsonPath("$.policy.maxWarningsBeforeAutoSubmit").value(5))
                .andExpect(jsonPath("$.policy.allowBacktracking").value(false));
    }

    @Test
    void testUpdatePolicy_NotFound() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("maxWarnings", 5);

        when(quizPolicyService.updatePolicy(anyLong(), anyInt(), any()))
                .thenReturn(null);

        mockMvc.perform(put("/api/quiz-policies/quiz/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("No policy found for this quiz"));
    }

    @Test
    void testUpdatePolicy_Error() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("maxWarnings", 5);

        when(quizPolicyService.updatePolicy(anyLong(), anyInt(), any()))
                .thenThrow(new RuntimeException("Update failed"));

        mockMvc.perform(put("/api/quiz-policies/quiz/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testCreatePolicy_Success() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("quizId", 1L);
        request.put("maxWarnings", 3);
        request.put("allowBacktracking", true);
        request.put("createdBy", 1L);

        when(quizPolicyService.createPolicy(anyLong(), anyInt(), anyBoolean(), anyLong()))
                .thenReturn(mockPolicy);

        mockMvc.perform(post("/api/quiz-policies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Quiz policy created successfully"))
                .andExpect(jsonPath("$.policy.quizId").value(1L));
    }

    @Test
    void testCreatePolicy_MissingQuizId() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("maxWarnings", 3);
        // Missing quizId

        mockMvc.perform(post("/api/quiz-policies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Quiz ID is required"));
    }

    @Test
    void testCreatePolicy_PolicyAlreadyExists() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("quizId", 1L);
        request.put("maxWarnings", 3);

        when(quizPolicyService.createPolicy(anyLong(), anyInt(), anyBoolean(), any()))
                .thenThrow(new IllegalStateException("Policy already exists for this quiz"));

        mockMvc.perform(post("/api/quiz-policies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists())
                .andExpect(jsonPath("$.suggestion").exists());
    }

    @Test
    void testCreatePolicy_Error() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("quizId", 1L);
        request.put("maxWarnings", 3);

        when(quizPolicyService.createPolicy(anyLong(), anyInt(), anyBoolean(), any()))
                .thenThrow(new RuntimeException("Database error"));

        mockMvc.perform(post("/api/quiz-policies")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testPolicyExists_True() throws Exception {
        when(quizPolicyService.policyExists(anyLong()))
                .thenReturn(true);

        mockMvc.perform(get("/api/quiz-policies/exists/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quizId").value(1L))
                .andExpect(jsonPath("$.policyExists").value(true));
    }

    @Test
    void testPolicyExists_False() throws Exception {
        when(quizPolicyService.policyExists(anyLong()))
                .thenReturn(false);

        mockMvc.perform(get("/api/quiz-policies/exists/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.quizId").value(999L))
                .andExpect(jsonPath("$.policyExists").value(false));
    }

    @Test
    void testPolicyExists_Error() throws Exception {
        when(quizPolicyService.policyExists(anyLong()))
                .thenThrow(new RuntimeException("Database error"));

        mockMvc.perform(get("/api/quiz-policies/exists/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testCreateDefaultPolicy_Success() throws Exception {
        when(quizPolicyService.createDefaultPolicy(anyLong(), anyLong()))
                .thenReturn(mockPolicy);

        mockMvc.perform(post("/api/quiz-policies/default/1")
                        .param("createdBy", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Default quiz policy created successfully"))
                .andExpect(jsonPath("$.policy.quizId").value(1L));
    }

    @Test
    void testCreateDefaultPolicy_WithoutCreatedBy() throws Exception {
        when(quizPolicyService.createDefaultPolicy(anyLong(), isNull()))
                .thenReturn(mockPolicy);

        mockMvc.perform(post("/api/quiz-policies/default/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Default quiz policy created successfully"));
    }

    @Test
    void testCreateDefaultPolicy_Error() throws Exception {
        when(quizPolicyService.createDefaultPolicy(anyLong(), anyLong()))
                .thenThrow(new RuntimeException("Failed to create default policy"));

        mockMvc.perform(post("/api/quiz-policies/default/1")
                        .param("createdBy", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }
}

