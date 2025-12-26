package com.testmian.quiz_app.dto;

/**
 * DTO for validating options and getting correctness info - used for inter-service communication
 */
public class OptionValidationResponse {
    private Boolean isValid;
    private Boolean isCorrect;
    private Float marks;
    private String message;

    public OptionValidationResponse() {}

    public OptionValidationResponse(Boolean isValid, Boolean isCorrect, Float marks, String message) {
        this.isValid = isValid;
        this.isCorrect = isCorrect;
        this.marks = marks;
        this.message = message;
    }

    public Boolean getIsValid() { return isValid; }
    public void setIsValid(Boolean isValid) { this.isValid = isValid; }

    public Boolean getIsCorrect() { return isCorrect; }
    public void setIsCorrect(Boolean isCorrect) { this.isCorrect = isCorrect; }

    public Float getMarks() { return marks; }
    public void setMarks(Float marks) { this.marks = marks; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}