package com.testmian.quiz_app.repository;

import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import com.testmian.quiz_app.entity.User;
import com.testmian.quiz_app.entity.Role;
import com.testmian.quiz_app.entity.UserStatus;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    @Query("SELECT u FROM User u WHERE u.email = :email AND u.deletedAt IS NULL")
    Optional<User> findActiveByEmail(@Param("email") String email);

    @Query("SELECT u FROM User u WHERE u.id = :id AND u.deletedAt IS NULL")
    Optional<User> findActiveById(@Param("id") Long id);
    
    Optional<User> findByEmail(String email);
    
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.status = :status AND u.deletedAt IS NULL")
    List<User> findByRoleAndStatus(@Param("role") Role role, @Param("status") UserStatus status);
    
    @Query("SELECT u FROM User u WHERE u.role.roleName = :roleName AND u.deletedAt IS NULL")
    List<User> findByRole_RoleName(@Param("roleName") String roleName);
}
