package com.example.quiz.controller;

import com.example.quiz.entity.QuizAssignment;
import com.example.quiz.entity.User;
import com.example.quiz.service.QuizService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
@RequiredArgsConstructor
public class AssignmentController {

    private final QuizService quizService;

    @PostMapping("/{quizId}/assign/{candidateId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<String> assignQuizToCandidate(
            @PathVariable Long quizId,
            @PathVariable Long candidateId) {

        String result = quizService.assignQuizToCandidate(quizId, candidateId, null);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{quizId}/assignments")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<List<QuizAssignment>> getQuizAssignments(@PathVariable Long quizId) {
        List<QuizAssignment> assignments = quizService.getAssignmentsByQuiz(quizId);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/assignments/my")
    public ResponseEntity<List<QuizAssignment>> getMyAssignments(@AuthenticationPrincipal User user) {
        List<QuizAssignment> assignments = quizService.getAssignmentsByCandidate(user.getUserId());
        return ResponseEntity.ok(assignments);
    }
}