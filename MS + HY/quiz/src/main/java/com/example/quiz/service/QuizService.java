package com.example.quiz.service;

import com.example.quiz.entity.*;
import com.example.quiz.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final QuizQuestionRepository quizQuestionRepository;
    private final QuizAssignmentRepository quizAssignmentRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;


    public Quiz getQuizById(Long quizId) {
        return quizRepository.findById(quizId)
                .filter(quiz -> !quiz.isDeleted())
                .orElseThrow(() -> new IllegalArgumentException("Quiz not found"));
    }

    @Transactional
    public String assignQuizToCandidate(Long quizId, Long candidateId, User assignedBy) {
        try {
            Quiz quiz = getQuizById(quizId);
            User candidate = userRepository.findById(candidateId)
                    .orElseThrow(() -> new IllegalArgumentException("Candidate not found"));

            // Check if already assigned (allow re-assignment if previous was deleted)
            Optional<QuizAssignment> existing = quizAssignmentRepository
                    .findLatestActiveAssignmentForQuizAndCandidate(quizId, candidateId);
            if (existing.isPresent()) {
                throw new IllegalArgumentException("Quiz already assigned to this candidate");
            }

            // Generate unique link
            String uniqueLink = UUID.randomUUID().toString();

            // Calculate expiration
            LocalDateTime expiresAt = quiz.getEndTime() != null ? quiz.getEndTime() :
                    LocalDateTime.now().plusDays(7);

            QuizAssignment assignment = new QuizAssignment();
            assignment.setQuiz(quiz);
            assignment.setCandidate(candidate);
            assignment.setUniqueLink(uniqueLink);
            assignment.setExpiresAt(expiresAt);
            assignment.setAssignedBy(assignedBy);

            QuizAssignment saved = quizAssignmentRepository.save(assignment);

            // Log audit (only if assignedBy is not null)
            if (assignedBy != null) {
                auditLogService.logAction(assignedBy, "ASSIGN", "QuizAssignment", saved.getAssignmentId(),
                        "Assigned quiz " + quiz.getTitle() + " to candidate " + candidate.getEmail());
            }

            return "Quiz assigned successfully. Unique link: " + uniqueLink;
        } catch (Exception e) {
            log.error("Error assigning quiz to candidate", e);
            throw e;
        }
    }

    public List<QuizAssignment> getAssignmentsByQuiz(Long quizId) {
        return quizAssignmentRepository.findAllActiveByQuizId(quizId);
    }

    public List<QuizAssignment> getAssignmentsByCandidate(Long candidateId) {
        return quizAssignmentRepository.findAllActiveByCandidateId(candidateId);
    }

}