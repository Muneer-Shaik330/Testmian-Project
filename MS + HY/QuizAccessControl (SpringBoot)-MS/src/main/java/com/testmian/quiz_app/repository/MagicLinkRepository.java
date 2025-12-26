package com.testmian.quiz_app.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.testmian.quiz_app.entity.MagicLink;

import java.util.Optional;

public interface MagicLinkRepository extends JpaRepository<MagicLink, Long> {
    Optional<MagicLink> findByTokenHashAndUsedFalse(String tokenHash);
    
    // Fetch with eager loading to avoid LazyInitializationException
    @Query("SELECT ml FROM MagicLink ml " +
           "LEFT JOIN FETCH ml.user u " +
           "LEFT JOIN FETCH u.role " +
           "LEFT JOIN FETCH ml.purpose " +
           "WHERE ml.tokenHash = :tokenHash AND ml.used = false")
    Optional<MagicLink> findByTokenHashAndUsedFalseWithRelations(@Param("tokenHash") String tokenHash);
}

