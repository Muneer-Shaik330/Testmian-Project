package com.testmian.quiz_app.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.testmian.quiz_app.service.FileStorageService;
import com.testmian.quiz_app.service.QuizAttemptService;
import com.testmian.quiz_app.service.QuizMonitoringService;
import com.testmian.quiz_app.config.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = QuizMonitoringController.class)
@AutoConfigureMockMvc(addFilters = false)
class QuizMonitoringControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private QuizMonitoringService quizMonitoringService;

    @MockitoBean
    private QuizAttemptService quizAttemptService;

    @MockitoBean
    private FileStorageService fileStorageService;

    @MockitoBean
    private JwtUtil jwtUtil;

    private Map<String, Object> mockAttemptStatus;
    private Map<String, Object> mockMonitoringStatus;

    @BeforeEach
    void setUp() {
        // Mock attempt status
        mockAttemptStatus = new HashMap<>();
        mockAttemptStatus.put("attemptId", 1L);
        mockAttemptStatus.put("candidateId", 1L);
        mockAttemptStatus.put("status", "IN_PROGRESS");

        // Mock monitoring status
        mockMonitoringStatus = new HashMap<>();
        mockMonitoringStatus.put("violationCount", 2);
        mockMonitoringStatus.put("warningCount", 1);
        mockMonitoringStatus.put("violations", new ArrayList<>());
        mockMonitoringStatus.put("warnings", new ArrayList<>());
        mockMonitoringStatus.put("status", "MONITORING");
    }

    @Test
    void testRecordViolation_Success() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("candidateId", 1L);
        request.put("violationKey", "NOISE_DETECTED");
        request.put("description", "Noise detected during quiz");
        request.put("deviceInfo", "Chrome Browser");

        mockMvc.perform(post("/api/attempt/1/violation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Violation recorded successfully"))
                .andExpect(jsonPath("$.violationKey").value("NOISE_DETECTED"))
                .andExpect(jsonPath("$.attemptId").value(1L));
    }

    @Test
    void testRecordViolation_Error() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("candidateId", 1L);
        request.put("violationKey", "INVALID_KEY");

        doThrow(new RuntimeException("Invalid violation key"))
                .when(quizMonitoringService).recordViolation(anyLong(), anyLong(), anyString(), anyString(), anyString(), anyString());

        mockMvc.perform(post("/api/attempt/1/violation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testRecordSnapshot_WithBase64Image() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("candidateId", 1L);
        request.put("image", "data:image/jpeg;base64,/9j/4AAQSkZJRg==");
        request.put("violationType", "WEBCAM_SNAPSHOT");

        when(quizMonitoringService.saveSnapshotImage(anyLong(), anyString(), anyString()))
                .thenReturn("violations/1/webcam_snapshot_123.jpg");

        mockMvc.perform(post("/api/attempt/1/violation/snapshot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Snapshot recorded successfully"))
                .andExpect(jsonPath("$.violationType").value("WEBCAM_SNAPSHOT"))
                .andExpect(jsonPath("$.imageUrl").exists());
    }

    @Test
    void testRecordSnapshot_WithMultipartFile() throws Exception {
        MockMultipartFile imageFile = new MockMultipartFile(
                "image",
                "snapshot.jpg",
                MediaType.IMAGE_JPEG_VALUE,
                "fake image content".getBytes()
        );

        when(quizMonitoringService.saveSnapshotImage(anyLong(), any(org.springframework.web.multipart.MultipartFile.class), anyString()))
                .thenReturn("violations/1/webcam_snapshot_123.jpg");

        mockMvc.perform(multipart("/api/attempt/1/violation/snapshot")
                        .file(imageFile)
                        .param("violationType", "WEBCAM_SNAPSHOT")
                        .param("candidateId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Snapshot recorded successfully"));
    }

    @Test
    void testRecordSnapshot_ExtractCandidateIdFromAttempt() throws Exception {
        Map<String, Object> request = new HashMap<>();
        request.put("image", "data:image/jpeg;base64,/9j/4AAQSkZJRg==");
        request.put("violationType", "INITIAL_SNAPSHOT");
        // candidateId not provided

        when(quizAttemptService.getAttemptStatus(anyLong()))
                .thenReturn(mockAttemptStatus);
        when(quizMonitoringService.saveSnapshotImage(anyLong(), anyString(), anyString()))
                .thenReturn("violations/1/initial_snapshot_123.jpg");

        mockMvc.perform(post("/api/attempt/1/violation/snapshot")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.violationType").value("INITIAL_SNAPSHOT"));
    }

    @Test
    void testGetViolations_Success() throws Exception {
        when(quizMonitoringService.getMonitoringStatus(anyLong()))
                .thenReturn(mockMonitoringStatus);

        mockMvc.perform(get("/api/quiz-monitoring/violations/1")
                        .param("candidateId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.violationCount").value(2))
                .andExpect(jsonPath("$.warningCount").value(1))
                .andExpect(jsonPath("$.attemptId").value(1L))
                .andExpect(jsonPath("$.violations").exists())
                .andExpect(jsonPath("$.warnings").exists());
    }

    @Test
    void testGetViolations_WithoutCandidateId() throws Exception {
        when(quizMonitoringService.getMonitoringStatus(anyLong()))
                .thenReturn(mockMonitoringStatus);

        mockMvc.perform(get("/api/quiz-monitoring/violations/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.violationCount").value(2));
    }

    @Test
    void testGetMonitoringStatus_Success() throws Exception {
        when(quizMonitoringService.getMonitoringStatus(anyLong()))
                .thenReturn(mockMonitoringStatus);

        mockMvc.perform(get("/api/quiz-monitoring/status/1")
                        .param("candidateId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.candidateId").value(1L))
                .andExpect(jsonPath("$.violationCount").value(2))
                .andExpect(jsonPath("$.status").value("MONITORING"));
    }

    @Test
    void testGetMonitoringStatus_Error() throws Exception {
        when(quizMonitoringService.getMonitoringStatus(anyLong()))
                .thenThrow(new RuntimeException("Attempt not found"));

        mockMvc.perform(get("/api/quiz-monitoring/status/999")
                        .param("candidateId", "1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    void testServeViolationImage_Success() throws Exception {
        Path mockPath = Paths.get("violations/1/initial_snapshot_123.jpg");
        java.io.File mockFile = new java.io.File("test-image.jpg");
        
        // Create a temporary file for testing
        try {
            mockFile.createNewFile();
            mockFile.deleteOnExit();

            when(fileStorageService.getFilePath(anyString()))
                    .thenReturn(mockFile.toPath());

            mockMvc.perform(get("/api/violations/violations/1/initial_snapshot_123.jpg"))
                    .andExpect(status().isOk())
                    .andExpect(header().exists("Content-Type"))
                    .andExpect(header().string("Content-Disposition", 
                            org.hamcrest.Matchers.containsString("inline")));
        } finally {
            if (mockFile.exists()) {
                mockFile.delete();
            }
        }
    }

    @Test
    void testServeViolationImage_NotFound() throws Exception {
        Path mockPath = Paths.get("violations/999/nonexistent.jpg");
        java.io.File mockFile = new java.io.File("nonexistent.jpg");

        when(fileStorageService.getFilePath(anyString()))
                .thenReturn(mockFile.toPath());

        mockMvc.perform(get("/api/violations/violations/999/nonexistent.jpg"))
                .andExpect(status().isNotFound());
    }

    @Test
    void testServeViolationImage_EmptyPath() throws Exception {
        mockMvc.perform(get("/api/violations/"))
                .andExpect(status().isNotFound());
    }
}

