package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.service.QuizTimerService;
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

@WebMvcTest(controllers = QuizTimerController.class)
@AutoConfigureMockMvc(addFilters = false)
class QuizTimerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private QuizTimerService quizTimerService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Map<String, Object> mockTimerStatus;

    @BeforeEach
    void setUp() {
        mockTimerStatus = new HashMap<>();
        mockTimerStatus.put("remainingSeconds", 1800L);
        mockTimerStatus.put("remainingMinutes", 30L);
        mockTimerStatus.put("elapsedSeconds", 0L);
        mockTimerStatus.put("elapsedMinutes", 0L);
        mockTimerStatus.put("totalMinutes", 30);
        mockTimerStatus.put("hasTimedOut", false);
        mockTimerStatus.put("status", "ACTIVE");
    }

    @Test
    void testGetRemainingTime_Success() throws Exception {
        when(quizTimerService.getRemainingTimeSeconds(anyLong()))
                .thenReturn(1800L);
        when(quizTimerService.getElapsedTimeSeconds(anyLong()))
                .thenReturn(0L);
        when(quizTimerService.hasTimedOut(anyLong()))
                .thenReturn(false);
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenReturn(mockTimerStatus);

        mockMvc.perform(get("/api/quiz-timer/1/remaining")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.remainingSeconds").value(1800L))
                .andExpect(jsonPath("$.remainingMinutes").value(30L))
                .andExpect(jsonPath("$.elapsedSeconds").value(0L))
                .andExpect(jsonPath("$.elapsedMinutes").value(0L))
                .andExpect(jsonPath("$.totalSeconds").value(1800L))
                .andExpect(jsonPath("$.totalMinutes").value(30))
                .andExpect(jsonPath("$.hasTimedOut").value(false))
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    @Test
    void testGetRemainingTime_TimedOut() throws Exception {
        when(quizTimerService.getRemainingTimeSeconds(anyLong()))
                .thenReturn(0L);
        when(quizTimerService.getElapsedTimeSeconds(anyLong()))
                .thenReturn(1800L);
        when(quizTimerService.hasTimedOut(anyLong()))
                .thenReturn(true);
        
        Map<String, Object> timedOutStatus = new HashMap<>(mockTimerStatus);
        timedOutStatus.put("remainingSeconds", 0L);
        timedOutStatus.put("remainingMinutes", 0L);
        timedOutStatus.put("elapsedSeconds", 1800L);
        timedOutStatus.put("hasTimedOut", true);
        timedOutStatus.put("totalMinutes", 30);
        
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenReturn(timedOutStatus);

        mockMvc.perform(get("/api/quiz-timer/1/remaining")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.hasTimedOut").value(true))
                .andExpect(jsonPath("$.status").value("EXPIRED"))
                .andExpect(jsonPath("$.remainingSeconds").value(0L));
    }

    @Test
    void testGetRemainingTime_Error() throws Exception {
        when(quizTimerService.getRemainingTimeSeconds(anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(get("/api/quiz-timer/999/remaining")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testGetTimerStatus_Success() throws Exception {
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenReturn(mockTimerStatus);

        mockMvc.perform(get("/api/quiz-timer/1/status")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.remainingSeconds").value(1800L))
                .andExpect(jsonPath("$.remainingMinutes").value(30L))
                .andExpect(jsonPath("$.hasTimedOut").value(false));
    }

    @Test
    void testGetTimerStatus_Error() throws Exception {
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(get("/api/quiz-timer/999/status")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testHasTimedOut_True() throws Exception {
        when(quizTimerService.hasTimedOut(anyLong()))
                .thenReturn(true);
        when(quizTimerService.getRemainingTimeMinutes(anyLong()))
                .thenReturn(0L);
        when(quizTimerService.getElapsedTimeMinutes(anyLong()))
                .thenReturn(30L);

        mockMvc.perform(get("/api/quiz-timer/1/has-timed-out")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.hasTimedOut").value(true))
                .andExpect(jsonPath("$.remainingMinutes").value(0L))
                .andExpect(jsonPath("$.elapsedMinutes").value(30L));
    }

    @Test
    void testHasTimedOut_False() throws Exception {
        when(quizTimerService.hasTimedOut(anyLong()))
                .thenReturn(false);
        when(quizTimerService.getRemainingTimeMinutes(anyLong()))
                .thenReturn(15L);
        when(quizTimerService.getElapsedTimeMinutes(anyLong()))
                .thenReturn(15L);

        mockMvc.perform(get("/api/quiz-timer/1/has-timed-out")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.hasTimedOut").value(false))
                .andExpect(jsonPath("$.remainingMinutes").value(15L))
                .andExpect(jsonPath("$.elapsedMinutes").value(15L));
    }

    @Test
    void testHasTimedOut_Error() throws Exception {
        when(quizTimerService.hasTimedOut(anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(get("/api/quiz-timer/999/has-timed-out")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }
}

