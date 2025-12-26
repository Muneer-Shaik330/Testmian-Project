package com.example.quiz.service;

import com.example.quiz.entity.DifficultyLevel;
import com.example.quiz.repository.DifficultyLevelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DifficultyLevelService {

    private final DifficultyLevelRepository difficultyLevelRepository;

    public DifficultyLevelService(DifficultyLevelRepository difficultyLevelRepository) {
        this.difficultyLevelRepository = difficultyLevelRepository;
    }
    /**
     * Get all difficulty levels
     */
    public List<DifficultyLevel> getAllDifficultyLevels() {
        return difficultyLevelRepository.findAll();
    }

    /**
     * Get difficulty level by ID
     */
    public Optional<DifficultyLevel> getDifficultyLevelById(Long difficultyId) {
        return difficultyLevelRepository.findById(difficultyId);
    }

    /**
     * Get difficulty level by difficulty key
     */
    public Optional<DifficultyLevel> getDifficultyLevelByKey(String difficultyKey) {
        return difficultyLevelRepository.findByDifficultyKeyIgnoreCase(difficultyKey);
    }

    /**
     * Check if difficulty level exists by key
     */
    public boolean existsByKey(String difficultyKey) {
        return difficultyLevelRepository.existsByDifficultyKey(difficultyKey);
    }

    /**
     * Create a new difficulty level
     */
    public DifficultyLevel createDifficultyLevel(DifficultyLevel difficultyLevel) {
        return difficultyLevelRepository.save(difficultyLevel);
    }

    /**
     * Update difficulty level
     */
    public Optional<DifficultyLevel> updateDifficultyLevel(Long difficultyId, DifficultyLevel difficultyLevel) {
        return difficultyLevelRepository.findById(difficultyId)
                .map(existing -> {
                    existing.setDifficultyKey(difficultyLevel.getDifficultyKey());
                    existing.setDisplayName(difficultyLevel.getDisplayName());
                    return difficultyLevelRepository.save(existing);
                });
    }

    /**
     * Delete difficulty level by ID
     */
    public boolean deleteDifficultyLevel(Long difficultyId) {
        if (difficultyLevelRepository.existsById(difficultyId)) {
            difficultyLevelRepository.deleteById(difficultyId);
            return true;
        }
        return false;
    }
}