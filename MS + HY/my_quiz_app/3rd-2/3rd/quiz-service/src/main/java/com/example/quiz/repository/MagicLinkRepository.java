package com.example.quiz.repository;

import com.example.quiz.entity.MagicLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MagicLinkRepository extends JpaRepository<MagicLink, Long> {
    Optional<MagicLink> findByTokenHash(String tokenHash);
    Optional<MagicLink> findByTokenHashAndUsedFalse(String tokenHash);
    Optional<MagicLink> findByCandidateIdAndQuizIdAndUsedFalse(Long candidateId, Long quizId);
}

