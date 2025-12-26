package com.testmian.quiz_app.service;

import com.testmian.quiz_app.dto.QuizCompletionEmailDTO;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    
    @Autowired
    private JavaMailSender mailSender;

    public void sendQuizCompletionEmail(QuizCompletionEmailDTO emailData) {
        try {
            log.info("Attempting to send quiz completion email - Admin: {}, Candidate: {}, Quiz: {}", 
                     emailData.getAdminEmail(), emailData.getCandidateEmail(), emailData.getQuizTitle());

            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            helper.setTo(emailData.getAdminEmail());
            helper.setSubject("Quiz Completed: " + emailData.getQuizTitle());

            // Create HTML email content
            String htmlContent = buildQuizCompletionEmailContent(emailData);
            helper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
            log.info("Quiz completion email sent successfully to admin: {}", emailData.getAdminEmail());

        } catch (MessagingException e) {
            log.error("Failed to send quiz completion email to {}: {}", emailData.getAdminEmail(), e.getMessage(), e);
            throw new RuntimeException("Failed to send email: " + e.getMessage(), e);
        }
    }

    private String buildQuizCompletionEmailContent(QuizCompletionEmailDTO emailData) {
        double percentage = (emailData.getScore() / (double) emailData.getTotalQuestions()) * 100;
        
        return "<!DOCTYPE html>" +
                "<html>" +
                "<head><meta charset='UTF-8'></head>" +
                "<body style='font-family: Arial, sans-serif; line-height: 1.6; color: #333;'>" +
                "<div style='max-width: 600px; margin: 0 auto; padding: 20px;'>" +
                "<h2 style='color: #4CAF50;'>Quiz Completion Notification</h2>" +
                "<p>Dear " + (emailData.getAdminName() != null ? emailData.getAdminName() : "Admin") + ",</p>" +
                "<p>The candidate <strong>" + emailData.getCandidateName() + "</strong> (" + emailData.getCandidateEmail() + ") " +
                "has completed the quiz <strong>" + emailData.getQuizTitle() + "</strong>.</p>" +
                "<div style='background-color: #f4f4f4; padding: 15px; border-radius: 5px; margin: 20px 0;'>" +
                "<h3 style='margin-top: 0;'>Quiz Results:</h3>" +
                "<ul style='list-style: none; padding: 0;'>" +
                "<li><strong>Score:</strong> " + emailData.getScore() + " / " + emailData.getTotalQuestions() + " (" + String.format("%.1f", percentage) + "%)</li>" +
                "<li><strong>Correct Answers:</strong> " + emailData.getCorrectAnswers() + " / " + emailData.getTotalQuestions() + "</li>" +
                "<li><strong>Attempt ID:</strong> " + emailData.getAttemptId() + "</li>" +
                "<li><strong>Assignment ID:</strong> " + emailData.getAssignmentId() + "</li>" +
                "</ul>" +
                "</div>" +
                "<p>Best regards,<br>Quiz Management System</p>" +
                "</div>" +
                "</body>" +
                "</html>";
    }
}