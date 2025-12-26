package com.testmian.quiz_app.service;

import com.testmian.quiz_app.entity.QuizPolicy;
import com.testmian.quiz_app.repository.QuizPolicyRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class QuizPolicyService {

    private static final Logger log = LoggerFactory.getLogger(QuizPolicyService.class);

    private final QuizPolicyRepository quizPolicyRepository;
    
    public QuizPolicyService(QuizPolicyRepository quizPolicyRepository) {
        this.quizPolicyRepository = quizPolicyRepository;
    }

    public QuizPolicy createPolicy(Long quizId, Integer maxWarnings, Boolean allowBacktracking, Long createdBy) {
        log.info("Creating quiz policy for quizId: {}, maxWarnings: {}, allowBacktracking: {}", quizId, maxWarnings, allowBacktracking);

        long existingCount = quizPolicyRepository.countByQuizId(quizId);
        if (existingCount > 0) {
            log.warn("Policy already exists for quizId: {}, preventing duplicate creation", quizId);
            throw new IllegalStateException("Quiz policy already exists for quiz ID: " + quizId +
                ". Use updatePolicy() instead of createPolicy() for existing policies.");
        }
        
        QuizPolicy policy = new QuizPolicy();
        policy.setQuizId(quizId);
        policy.setMaxWarningsBeforeAutoSubmit(maxWarnings != null ? maxWarnings : 3);
        policy.setAllowBacktracking(allowBacktracking != null ? allowBacktracking : true);
        policy.setCreatedBy(createdBy);
        policy.setCreatedAt(LocalDateTime.now());
        
        QuizPolicy savedPolicy = quizPolicyRepository.save(policy);
        log.info("Created quiz policy with ID: {} for quizId: {}", savedPolicy.getPolicyId(), quizId);
        
        return savedPolicy;
    }

    public Optional<QuizPolicy> getPolicyByQuizId(Long quizId) {
        log.debug("Getting quiz policy for quizId: {}", quizId);
        return Optional.ofNullable(quizPolicyRepository.findByQuizId(quizId));
    }

    public QuizPolicy updatePolicy(Long quizId, Integer maxWarnings, Boolean allowBacktracking) {
        log.info("Updating quiz policy for quizId: {}", quizId);
        
        QuizPolicy existingPolicy = quizPolicyRepository.findByQuizId(quizId);
        if (existingPolicy == null) {
            log.warn("No quiz policy found for quizId: {}, cannot update", quizId);
            return null;
        }
        
        if (maxWarnings != null) {
            existingPolicy.setMaxWarningsBeforeAutoSubmit(maxWarnings);
        }
        
        if (allowBacktracking != null) {
            existingPolicy.setAllowBacktracking(allowBacktracking);
        }
        
        existingPolicy.setUpdatedAt(LocalDateTime.now());
        
        QuizPolicy updatedPolicy = quizPolicyRepository.save(existingPolicy);
        log.info("Updated quiz policy with ID: {} for quizId: {}", updatedPolicy.getPolicyId(), quizId);
        
        return updatedPolicy;
    }

    public boolean policyExists(Long quizId) {
        return quizPolicyRepository.existsByQuizId(quizId);
    }

    public QuizPolicy createDefaultPolicy(Long quizId, Long createdBy) {
        log.info("Creating default policy for quizId: {}", quizId);
        return createPolicy(quizId, 3, true, createdBy);
    }
}