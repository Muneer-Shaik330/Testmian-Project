package com.testmian.quiz_app.controller;

import com.testmian.quiz_app.entity.Option;
import com.testmian.quiz_app.service.OptionService;
import com.testmian.quiz_app.dto.OptionValidationResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/options")
public class OptionController {

    @Autowired
    private OptionService optionService;

    //  Get all active (non-deleted) options for a question
    @GetMapping("/{questionId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public List<Option> getOptionsByQuestion(@PathVariable Integer questionId) {
        return optionService.getOptionsByQuestion(questionId);
    }

    // Create option for a question
    @PostMapping("/{questionId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Option> createOption(@PathVariable Integer questionId, @RequestBody Option option) {
        Option created = optionService.createOption(questionId, option);
        return ResponseEntity.ok(created);
    }

    //  Update an existing option
    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('SUPERADMIN')")
    public ResponseEntity<Option> updateOption(@PathVariable Integer id, @RequestBody Option updated) {
        Option updatedOption = optionService.updateOption(id, updated);
        return ResponseEntity.ok(updatedOption);
    }

    // Validate option and get correctness info (for inter-service communication)
    @GetMapping("/{optionId}/validate")
    public ResponseEntity<OptionValidationResponse> validateOption(@PathVariable Integer optionId) {
        System.out.println("OptionController.validateOption() - Validating option ID: " + optionId);
        try {
            // Get the option from database
            Option option = optionService.getOptionById(optionId);
            System.out.println("Option found - Option ID: " + option.getOptionId() + ", isCorrect: " + option.getIsCorrect() + ", deletedAt: " + option.getDeletedAt());
            
            // Check if option is deleted
            if (option.getDeletedAt() != null) {
                System.out.println("Option " + optionId + " has been deleted");
                OptionValidationResponse response = new OptionValidationResponse();
                response.setIsValid(false);
                response.setIsCorrect(false);
                response.setMarks(0.0f);
                response.setMessage("Option has been deleted");
                return ResponseEntity.ok(response);
            }
            
            // Get the actual isCorrect value from database
            // CRITICAL: Handle MySQL TINYINT(1) which can be stored as 0/1 but read as Boolean
            Boolean isCorrect = false;
            Object isCorrectValue = option.getIsCorrect();
            
            System.out.println("Raw isCorrect value from entity - type: " + (isCorrectValue != null ? isCorrectValue.getClass().getName() : "null") + 
                             ", value: " + isCorrectValue);
            
            if (isCorrectValue instanceof Boolean) {
                isCorrect = (Boolean) isCorrectValue;
                System.out.println("Parsed as Boolean: " + isCorrect);
            } else if (isCorrectValue instanceof Integer) {
                isCorrect = ((Integer) isCorrectValue) == 1;
                System.out.println("Parsed as Integer: " + isCorrectValue + " -> " + isCorrect);
            } else if (isCorrectValue instanceof Long) {
                isCorrect = ((Long) isCorrectValue) == 1L;
                System.out.println("Parsed as Long: " + isCorrectValue + " -> " + isCorrect);
            } else if (isCorrectValue instanceof Byte) {
                // MySQL TINYINT(1) might be read as Byte
                isCorrect = ((Byte) isCorrectValue) == 1;
                System.out.println("Parsed as Byte: " + isCorrectValue + " -> " + isCorrect);
            } else if (isCorrectValue != null) {
                // Try to parse as string/number
                String strValue = isCorrectValue.toString().trim();
                isCorrect = "1".equals(strValue) || "true".equalsIgnoreCase(strValue) || Boolean.parseBoolean(strValue);
                System.out.println("Parsed as String: " + strValue + " -> " + isCorrect);
            } else {
                // Null value - default to false
                System.out.println("isCorrect is null, defaulting to false");
                isCorrect = false;
            }
            
            Float marks = isCorrect ? 1.0f : 0.0f;
            
            System.out.println("FINAL Option validation result - Option ID: " + optionId + 
                             ", raw isCorrect: " + option.getIsCorrect() + 
                             ", parsed isCorrect: " + isCorrect + 
                             ", marks: " + marks);
            
            // Return validation response with actual correctness from database
            OptionValidationResponse response = new OptionValidationResponse();
            response.setIsValid(true); // Option exists and is not deleted
            response.setIsCorrect(isCorrect); // Get actual isCorrect value from database
            response.setMarks(marks); // 1 mark if correct, 0 if incorrect
            response.setMessage("Option validated successfully");
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            // Option not found
            System.err.println("Option not found: " + optionId + " - " + e.getMessage());
            OptionValidationResponse response = new OptionValidationResponse();
            response.setIsValid(false);
            response.setIsCorrect(false);
            response.setMarks(0.0f);
            response.setMessage("Option not found: " + e.getMessage());
            
            return ResponseEntity.status(404).body(response);
        } catch (Exception e) {
            // Other errors
            System.err.println("Error validating option " + optionId + ": " + e.getMessage());
            e.printStackTrace();
            OptionValidationResponse response = new OptionValidationResponse();
            response.setIsValid(false);
            response.setIsCorrect(false);
            response.setMarks(0.0f);
            response.setMessage("Error validating option: " + e.getMessage());
            
            return ResponseEntity.status(500).body(response);
        }
    }
}
