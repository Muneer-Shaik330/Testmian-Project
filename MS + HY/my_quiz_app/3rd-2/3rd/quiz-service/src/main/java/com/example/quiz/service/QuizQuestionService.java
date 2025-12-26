package com.example.quiz.service;

import com.example.quiz.dto.QuizQuestionDTO;
import com.example.quiz.entity.Quiz;
import com.example.quiz.entity.QuizQuestion;
import com.example.quiz.repository.QuizRepository;
import com.example.quiz.repository.QuizQuestionRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.stream.Collectors;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class QuizQuestionService {
 
    private static final Logger log = LoggerFactory.getLogger(QuizQuestionService.class);

    private final QuizQuestionRepository repository;
    private final QuizRepository quizRepository;
    private final RestTemplate restTemplate;
    
    @Value("${app.services.auth-url:http://localhost:8081}")
    private String authServiceUrl;

    public QuizQuestionService(QuizQuestionRepository repository, QuizRepository quizRepository, RestTemplate restTemplate) {
        this.repository = repository;
        this.quizRepository = quizRepository;
        this.restTemplate = restTemplate;
    }

    public List<QuizQuestion> findAllActive() {
        return repository.findAllActive();
    }

    public QuizQuestion findActiveById(Integer id) {
        QuizQuestion qq = repository.findActiveById(id);
        if (qq == null) throw new RuntimeException("Quiz question not found");
        return qq;
    }

    public QuizQuestion create(QuizQuestionDTO dto) {
        log.info("Creating quiz-question association: quizId={}, questionId={}", dto.getQuizId(), dto.getQuestionId());
        
        // Validate quiz exists and is not deleted (allow inactive quizzes for editing)
        Quiz quiz = quizRepository.findById(dto.getQuizId())
                .filter(q -> q.getDeletedAt() == null) // Only exclude deleted quizzes
                .orElseThrow(() -> {
                    log.error("Quiz not found or deleted: quizId={}", dto.getQuizId());
                    return new RuntimeException("Quiz not found or deleted");
                });
        
        // Validate questionId is provided
        if (dto.getQuestionId() == null) {
            log.error("Question ID is null for quizId={}", dto.getQuizId());
            throw new RuntimeException("Question ID is required");
        }
        
        Long questionId = dto.getQuestionId().longValue();
        log.info("Processing question assignment: quizId={}, questionId={}", quiz.getQuizId(), questionId);
        
        // Check for duplicate question (only check non-deleted questions)
        repository.findByQuiz_QuizIdAndQuestionIdAndDeletedAtIsNull(
            quiz.getQuizId().longValue(), 
            questionId
        ).ifPresent(existing -> {
            log.warn("Question {} is already assigned to quiz {}", questionId, quiz.getQuizId());
            throw new RuntimeException("Question is already assigned to this quiz");
        });
        
        QuizQuestion qq = new QuizQuestion();
        qq.setQuiz(quiz);
        qq.setQuestionId(questionId);
        qq.setMarks(dto.getMarks() == null ? 1.0f : dto.getMarks());
        
        QuizQuestion saved = repository.save(qq);
        log.info("Successfully created quiz-question association: id={}, quizId={}, questionId={}", 
                 saved.getId(), quiz.getQuizId(), questionId);
        return saved;
    }

    public QuizQuestion update(Integer id, QuizQuestionDTO dto) {
        QuizQuestion quizQuestion = findActiveById(id);
        if (dto.getQuizId() != null) {
            // Allow inactive quizzes for editing (only exclude deleted)
            Quiz quiz = quizRepository.findById(dto.getQuizId())
                    .filter(q -> q.getDeletedAt() == null)
                    .orElseThrow(() -> new RuntimeException("Quiz not found or deleted"));
            quizQuestion.setQuiz(quiz);
        }
        if (dto.getQuestionId() != null) {
            quizQuestion.setQuestionId(dto.getQuestionId().longValue());
        }
        if (dto.getMarks() != null) {
            quizQuestion.setMarks(dto.getMarks());
        }
        return repository.save(quizQuestion);
    }

    public void softDelete(Integer id, Long deletedBy) {
        QuizQuestion quizQuestion = findActiveById(id);
        quizQuestion.setDeletedAt(LocalDateTime.now());
        quizQuestion.setDeletedBy(deletedBy);
        repository.save(quizQuestion);
    }
    
    // Soft delete by quiz ID and question ID (for removing questions from quiz)
    public void softDeleteByQuizAndQuestion(Integer quizId, Integer questionId, Long deletedBy) {
        Long quizIdLong = quizId.longValue();
        Long questionIdLong = questionId.longValue();
        
        QuizQuestion quizQuestion = repository.findByQuiz_QuizIdAndQuestionIdAndDeletedAtIsNull(
            quizIdLong, 
            questionIdLong
        ).orElseThrow(() -> new RuntimeException("Question is not assigned to this quiz"));
        
        quizQuestion.setDeletedAt(LocalDateTime.now());
        quizQuestion.setDeletedBy(deletedBy);
        repository.save(quizQuestion);
        log.info("Soft deleted quiz-question association: quizId={}, questionId={}", quizId, questionId);
    }

    public QuizQuestion restore(Integer id) {
        QuizQuestion quizQuestion = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quiz question not found"));
        if (quizQuestion.getDeletedAt() == null) {
            throw new RuntimeException("Quiz question is not deleted");
        }
        quizQuestion.setDeletedAt(null);
        quizQuestion.setDeletedBy(null);
        return repository.save(quizQuestion);
    }

    // New methods for getting quiz statistics
    public int getTotalQuestionsByQuizId(Integer quizId) {
        return repository.findByQuiz_QuizIdAndDeletedAtIsNull(quizId.longValue()).size();
    }

    public int getTotalMarksByQuizId(Integer quizId) {
        // Total marks = number of questions (each question = 1 mark)
        return getTotalQuestionsByQuizId(quizId);
    }

}