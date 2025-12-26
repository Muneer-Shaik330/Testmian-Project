package com.testmian.quiz_app.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.testmian.quiz_app.entity.QuizAttemptEntity;
import com.testmian.quiz_app.service.FileStorageService;
import com.testmian.quiz_app.service.QuizAttemptService;
import com.testmian.quiz_app.service.ServiceCommunicationService;
import com.testmian.quiz_app.service.QuizMonitoringService;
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

import java.time.LocalDateTime;
import java.util.*;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = QuizAttemptController.class)
@AutoConfigureMockMvc(addFilters = false)
class QuizAttemptControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private QuizAttemptService quizAttemptService;

    @MockitoBean
    private ServiceCommunicationService serviceCommunicationService;

    @MockitoBean
    private QuizTimerService quizTimerService;

    @MockitoBean
    private QuizMonitoringService quizMonitoringService;

    @MockitoBean
    private FileStorageService fileStorageService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Map<String, Object> mockAttemptResponse;
    private Map<String, Object> mockAttemptStatus;
    private Map<String, Object> mockTimerStatus;
    private Map<String, Object> mockMonitoringStatus;

    @BeforeEach
    void setUp() {
        // Mock start attempt response
        mockAttemptResponse = new HashMap<>();
        mockAttemptResponse.put("success", true);
        mockAttemptResponse.put("attemptId", 1L);
        mockAttemptResponse.put("assignmentId", 1L);
        mockAttemptResponse.put("startTime", LocalDateTime.now().toString());
        mockAttemptResponse.put("questions", new ArrayList<>());

        // Mock attempt status
        mockAttemptStatus = new HashMap<>();
        mockAttemptStatus.put("attemptId", 1L);
        mockAttemptStatus.put("status", "IN_PROGRESS");
        mockAttemptStatus.put("startTime", LocalDateTime.now());
        mockAttemptStatus.put("candidateId", 1L);
        mockAttemptStatus.put("assignmentId", 1L);
        mockAttemptStatus.put("totalScore", 0.0);
        mockAttemptStatus.put("violationCount", 0);
        mockAttemptStatus.put("warningCount", 0);

        // Mock timer status
        mockTimerStatus = new HashMap<>();
        mockTimerStatus.put("remainingSeconds", 1800L);
        mockTimerStatus.put("remainingMinutes", 30L);
        mockTimerStatus.put("elapsedSeconds", 0L);
        mockTimerStatus.put("hasTimedOut", false);

        // Mock monitoring status
        mockMonitoringStatus = new HashMap<>();
        mockMonitoringStatus.put("violationCount", 0);
        mockMonitoringStatus.put("warningCount", 0);
        mockMonitoringStatus.put("violations", new ArrayList<>());
        mockMonitoringStatus.put("warnings", new ArrayList<>());
    }

    @Test
    void testStartQuizAttemptByAssignment_Success() throws Exception {
        when(quizAttemptService.startQuizAttempt(anyLong(), anyLong()))
                .thenReturn(mockAttemptResponse);

        mockMvc.perform(post("/attempts/start-by-assignment")
                        .param("assignmentId", "1")
                        .param("candidateId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.attemptId").value(1L));
    }

    @Test
    void testStartQuizAttemptByAssignment_AssignmentNotFound() throws Exception {
        when(quizAttemptService.startQuizAttempt(anyLong(), anyLong()))
                .thenThrow(new RuntimeException("Assignment not found"));

        mockMvc.perform(post("/attempts/start-by-assignment")
                        .param("assignmentId", "999")
                        .param("candidateId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testSubmitAnswer_Success() throws Exception {
        Map<String, Object> answerResponse = new HashMap<>();
        answerResponse.put("success", true);
        answerResponse.put("isCorrect", true);
        answerResponse.put("marksObtained", 1.0f);

        when(quizAttemptService.submitAnswer(anyLong(), anyLong(), anyLong()))
                .thenReturn(answerResponse);

        mockMvc.perform(post("/attempts/answer")
                        .param("attemptId", "1")
                        .param("questionId", "1")
                        .param("selectedOptionId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.isCorrect").value(true));
    }

    @Test
    void testSubmitAnswer_AttemptNotFound() throws Exception {
        when(quizAttemptService.submitAnswer(anyLong(), anyLong(), anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(post("/attempts/answer")
                        .param("attemptId", "999")
                        .param("questionId", "1")
                        .param("selectedOptionId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testSubmitQuizAttempt_Success() throws Exception {
        mockMvc.perform(post("/attempts/submit/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.status").value("SUBMITTED"));
    }

    @Test
    void testSubmitQuizAttempt_Error() throws Exception {
        when(quizAttemptService.submitQuizAttempt(anyLong()))
                .thenThrow(new RuntimeException("Failed to submit"));

        mockMvc.perform(post("/attempts/submit/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testGetAttemptStatus_Success() throws Exception {
        when(quizAttemptService.getAttemptStatus(anyLong()))
                .thenReturn(mockAttemptStatus);
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenReturn(mockTimerStatus);
        when(quizMonitoringService.getMonitoringStatus(anyLong()))
                .thenReturn(mockMonitoringStatus);

        mockMvc.perform(get("/attempts/1/status")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.status").value("IN_PROGRESS"))
                .andExpect(jsonPath("$.timer").exists())
                .andExpect(jsonPath("$.monitoring").exists());
    }

    @Test
    void testGetAttemptStatus_NotFound() throws Exception {
        when(quizAttemptService.getAttemptStatus(anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(get("/attempts/999/status")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testGetQuestionHistory_Success() throws Exception {
        List<Map<String, Object>> questions = new ArrayList<>();
        Map<String, Object> question = new HashMap<>();
        question.put("questionId", 1L);
        question.put("questionText", "Test question");
        question.put("isCorrect", true);
        questions.add(question);

        when(quizAttemptService.getQuestionHistory(anyLong()))
                .thenReturn(questions);

        mockMvc.perform(get("/attempts/1/questions")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].questionId").value(1L))
                .andExpect(jsonPath("$[0].questionText").value("Test question"));
    }

    @Test
    void testGetQuestionHistory_NotFound() throws Exception {
        when(quizAttemptService.getQuestionHistory(anyLong()))
                .thenReturn(new ArrayList<>());

        mockMvc.perform(get("/attempts/999/questions")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("No questions found"));
    }

    @Test
    void testGetTimerInfo_Success() throws Exception {
        when(quizTimerService.getTimerStatus(anyLong()))
                .thenReturn(mockTimerStatus);

        mockMvc.perform(get("/attempts/1/timer")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.remainingSeconds").value(1800L))
                .andExpect(jsonPath("$.hasTimedOut").value(false));
    }

    @Test
    void testSaveSnapshot_Success() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("candidateId", 1L);
        request.put("image", "base64encodedimagedata");

        QuizAttemptEntity mockAttempt = new QuizAttemptEntity();
        mockAttempt.setAttemptId(1L);
        mockAttempt.setSnapshotUrl("violations/1/initial_snapshot_123.jpg");

        when(fileStorageService.saveBase64Image(anyString(), anyLong(), anyString()))
                .thenReturn("violations/1/initial_snapshot_123.jpg");
        when(quizAttemptService.saveSnapshot(anyLong(), anyString(), anyLong()))
                .thenReturn(mockAttempt);

        mockMvc.perform(post("/attempts/1/snapshot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.snapshotUrl").exists());
    }

    @Test
    void testSaveSnapshot_MissingImage() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("candidateId", 1L);
        // Missing image field

        mockMvc.perform(post("/attempts/1/snapshot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Image data is required"));
    }

    @Test
    void testSaveSnapshot_ExtractCandidateIdFromAttempt() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("image", "base64encodedimagedata");
        // candidateId not provided, should be extracted from attempt

        QuizAttemptEntity mockAttempt = new QuizAttemptEntity();
        mockAttempt.setAttemptId(1L);
        mockAttempt.setSnapshotUrl("violations/1/initial_snapshot_123.jpg");

        when(quizAttemptService.getAttemptStatus(anyLong()))
                .thenReturn(mockAttemptStatus);
        when(fileStorageService.saveBase64Image(anyString(), anyLong(), anyString()))
                .thenReturn("violations/1/initial_snapshot_123.jpg");
        when(quizAttemptService.saveSnapshot(anyLong(), anyString(), anyLong()))
                .thenReturn(mockAttempt);

        mockMvc.perform(post("/attempts/1/snapshot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}

