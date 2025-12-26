package com.example.quiz.repository;

import com.example.quiz.entity.MagicLinkPurpose;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MagicLinkPurposeRepository extends JpaRepository<MagicLinkPurpose, Long> {
    Optional<MagicLinkPurpose> findByPurposeKey(String purposeKey);
}

