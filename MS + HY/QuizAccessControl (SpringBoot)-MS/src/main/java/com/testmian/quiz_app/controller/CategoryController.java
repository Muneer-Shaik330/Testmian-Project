package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.dto.CategoryListDTO;
import com.testmian.quiz_app.entity.Category;
import com.testmian.quiz_app.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<List<CategoryListDTO>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Category> getCategoryById(@PathVariable Integer id) {
        return categoryService.getCategoryById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Category> createCategory(@RequestBody Category category,
    		@RequestHeader("Authorization") String token) {
         Category saved = categoryService.createCategory(category, token);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Category> updateCategory(@PathVariable Integer id, 
    		@RequestBody Category category, @RequestHeader("Authorization") String token) {
        return ResponseEntity.ok(categoryService.updateCategory(id, category, token));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<String> deleteCategory(@PathVariable Integer id, @RequestHeader("Authorization") String token) {
        categoryService.deleteCategory(id, token);
        return ResponseEntity.ok("Category deleted successfully.");
    }

    @PatchMapping("/{id}/restore")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Category> restoreCategory(@PathVariable Integer id, @RequestHeader("Authorization") String token) {
        return ResponseEntity.ok(categoryService.restoreCategory(id, token));
    }
}
