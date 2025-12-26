package com.testmian.quiz_app.service;

import com.testmian.quiz_app.dto.CategoryListDTO;
import com.testmian.quiz_app.entity.Category;
import com.testmian.quiz_app.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    @Autowired
    private AuthService authService;
    
    @Autowired
    private CategoryRepository categoryRepository;

    // Get all non-deleted categories (list view - description excluded)
    public List<CategoryListDTO> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(this::toListDto)
                .collect(Collectors.toList());
    }
    
    private CategoryListDTO toListDto(Category category) {
        CategoryListDTO dto = new CategoryListDTO();
        dto.setCategoryId(category.getCategoryId());
        dto.setCategoryName(category.getCategoryName());
        // Description excluded from list view
        dto.setCreatedBy(category.getCreatedBy());
        dto.setUpdatedBy(category.getUpdatedBy());
        dto.setDeletedBy(category.getDeletedBy());
        dto.setCreatedAt(category.getCreatedAt());
        dto.setUpdatedAt(category.getUpdatedAt());
        dto.setDeletedAt(category.getDeletedAt());
        return dto;
    }

    // Get category by ID
    public Optional<Category> getCategoryById(Integer id) {
        return categoryRepository.findById(id)
                .filter(c -> c.getDeletedAt() == null);
    }

    // Create new category
    public Category createCategory(Category category, String token) {
        if (category.getCategoryName() == null || category.getCategoryName().trim().isEmpty()) {
            throw new RuntimeException("Category name cannot be null or empty.");
        }

        if (categoryRepository.existsByCategoryName(category.getCategoryName())) {
            throw new RuntimeException("Category with this name already exists.");
        }

        // Set audit information
        Long currentUserId = authService.getCurrentUserId(token);
        category.setCreatedBy(currentUserId.intValue());
        category.setUpdatedBy(null);
        category.setDeletedBy(null);
        
        // Ensure timestamps are not null
        category.setCreatedAt(LocalDateTime.now());
        category.setUpdatedAt(null);
        category.setDeletedAt(null);

        return categoryRepository.save(category);
    }

    // Update existing category
    public Category updateCategory(Integer id, Category updatedCategory, String token) {
        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found."));

        if (updatedCategory.getCategoryName() == null || updatedCategory.getCategoryName().trim().isEmpty()) {
            throw new RuntimeException("Category name cannot be null or empty.");
        }

        // Set updated by information
        Long currentUserId = authService.getCurrentUserId(token);
        existing.setUpdatedBy(currentUserId.intValue());
        
        existing.setCategoryName(updatedCategory.getCategoryName());
        existing.setDescription(updatedCategory.getDescription());
        existing.setUpdatedAt(LocalDateTime.now());

        return categoryRepository.save(existing);
    }

    // Soft delete category
    public void deleteCategory(Integer id, String token) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found."));

        // Set deleted by information
        Long currentUserId = authService.getCurrentUserId(token);
        category.setDeletedBy(currentUserId.intValue());
        category.setDeletedAt(LocalDateTime.now());
        categoryRepository.save(category);
    }

    // Restore soft-deleted category
    public Category restoreCategory(Integer id, String token) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found."));

        if (category.getDeletedAt() != null) {
            // Set restored by information
            Long currentUserId = authService.getCurrentUserId(token);
            category.setUpdatedBy(currentUserId.intValue());
            category.setDeletedAt(null);
            category.setUpdatedAt(LocalDateTime.now());
            categoryRepository.save(category);
        }
        return category;
    }
}
