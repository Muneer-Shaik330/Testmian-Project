package com.example.quiz.exception;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Object> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 400);
        body.put("error", "Bad Request");
        body.put("message", "Validation failed");
        body.put("errors", ex.getBindingResult().getFieldErrors().stream().map(err -> {
            Map<String, Object> e = new HashMap<>();
            e.put("field", err.getField());
            e.put("message", err.getDefaultMessage());
            e.put("rejectedValue", err.getRejectedValue());
            return e;
        }).collect(Collectors.toList()));
        return ResponseEntity.badRequest().body(body);
    }

    @ResponseStatus(HttpStatus.BAD_REQUEST)
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Object> handleDataIntegrity(DataIntegrityViolationException ex) {
        String lower = String.valueOf(ex.getMostSpecificCause().getMessage()).toLowerCase();
        String message = "Data integrity violation";
        if (lower.contains("foreign key") && lower.contains("question_id")) {
            message = "Invalid questionId: referenced question does not exist";
        } else if (lower.contains("foreign key") && lower.contains("quiz_id")) {
            message = "Invalid quizId: referenced quiz does not exist";
        }
        Map<String, Object> body = new HashMap<>();
        body.put("status", 400);
        body.put("error", "Bad Request");
        body.put("message", message);
        return ResponseEntity.badRequest().body(body);
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Object> handleRuntimeException(RuntimeException ex) {
        String message = ex.getMessage();
        Map<String, Object> body = new HashMap<>();
        
        // Check if it's a "not found" type error
        if (message != null && (message.contains("not found") || message.contains("Not found"))) {
            body.put("status", 404);
            body.put("error", "Not Found");
            body.put("message", message);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
        }
        
        // Default to 400 for other runtime exceptions
        body.put("status", 400);
        body.put("error", "Bad Request");
        body.put("message", message != null ? message : "An error occurred");
        return ResponseEntity.badRequest().body(body);
    }
}