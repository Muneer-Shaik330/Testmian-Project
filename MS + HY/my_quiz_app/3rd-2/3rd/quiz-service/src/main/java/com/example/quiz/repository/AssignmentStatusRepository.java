package com.example.quiz.repository;

import com.example.quiz.entity.AssignmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AssignmentStatusRepository extends JpaRepository<AssignmentStatus, Long> {

    @Query("SELECT a FROM AssignmentStatus a WHERE a.statusKey = :statusKey")
    Optional<AssignmentStatus> findByStatusKey(@Param("statusKey") String statusKey);

    @Query("SELECT a FROM AssignmentStatus a WHERE a.assignmentStatusId = :id")
    Optional<AssignmentStatus> findByAssignmentStatusId(@Param("id") Long id);
}