package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.entity.QuestionType;
import com.testmian.quiz_app.service.QuestionTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/question-types")
public class QuestionTypeController {

    @Autowired
    private QuestionTypeService questionTypeService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<List<QuestionType>> getAll() {
        return ResponseEntity.ok(questionTypeService.getAll());
    }

}