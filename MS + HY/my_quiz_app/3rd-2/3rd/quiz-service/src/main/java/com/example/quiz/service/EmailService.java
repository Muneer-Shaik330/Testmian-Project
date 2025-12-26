package com.example.quiz.service;

import com.example.quiz.entity.MagicLink;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {
	
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);


    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final KafkaTemplate<String, String> kafkaTemplate;
    
    public EmailService(JavaMailSender mailSender, TemplateEngine templateEngine, KafkaTemplate<String, String> kafkaTemplate) {
        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.kafkaTemplate = kafkaTemplate;
    }
    
    @Autowired
    private ObjectMapper objectMapper;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void sendMagicLinkEmail(String toEmail, String recipientName, String magicLinkUrl,
                                   MagicLink.Purpose purpose, LocalDateTime expiresAt) {
        log.info("Attempting to send magic link email to: {}, purpose: {}", toEmail, purpose);
        try {
            Context context = new Context();
            context.setVariable("recipientName", recipientName);
            context.setVariable("magicLinkUrl", magicLinkUrl);
            context.setVariable("purpose", purpose.toString());
            context.setVariable("expiresAt", expiresAt);

            String htmlContent = templateEngine.process("magic-link-email", context);
            log.debug("Email template processed successfully for magic link");

            sendEmail(toEmail, "Your Magic Link", htmlContent);
            log.info("Magic link email sent successfully to: {}", toEmail);

            // Send success to Kafka
            try {
                kafkaTemplate.send("email-events", objectMapper.writeValueAsString(Map.of(
                        "type", "MAGIC_LINK_SENT",
                        "toEmail", toEmail,
                        "purpose", purpose.toString(),
                        "status", "SUCCESS"
                )));
            } catch (Exception e) {
                log.warn("Failed to send Kafka message for magic link success: {}", e.getMessage());
            }

        } catch (Exception e) {
            log.error("Failed to send magic link email to {}: {}", toEmail, e.getMessage(), e);

            // Send failure to Kafka
            try {
                kafkaTemplate.send("email-events", objectMapper.writeValueAsString(Map.of(
                        "type", "MAGIC_LINK_FAILED",
                        "toEmail", toEmail,
                        "purpose", purpose.toString(),
                        "status", "FAILED",
                        "error", e.getMessage()
                )));
            } catch (Exception kafkaException) {
                log.warn("Failed to send Kafka message for magic link failure: {}", kafkaException.getMessage());
            }
        }
    }

    @Async
    public void sendQuizAssignmentEmail(String toEmail, String recipientName, String quizTitle,
                                       String quizLink, LocalDateTime startTime, LocalDateTime endTime) {
        log.info("=== EMAIL SERVICE: Attempting to send quiz assignment email ===");
        log.info("To: {}, Recipient: {}, Quiz: {}", toEmail, recipientName, quizTitle);
        log.info("Quiz Link: {}", quizLink);
        log.info("From Email: {}", fromEmail);
        
        try {
            // Validate inputs
            if (toEmail == null || toEmail.trim().isEmpty()) {
                throw new IllegalArgumentException("Recipient email cannot be null or empty");
            }
            if (mailSender == null) {
                throw new IllegalStateException("JavaMailSender is not configured");
            }
            
            Context context = new Context();
            context.setVariable("recipientName", recipientName);
            context.setVariable("quizTitle", quizTitle);
            context.setVariable("quizLink", quizLink);
            context.setVariable("startTime", startTime);
            context.setVariable("endTime", endTime);

            log.info("Processing email template: quiz-assignment-email");
            String htmlContent = templateEngine.process("quiz-assignment-email", context);
            log.info("Email template processed successfully. Content length: {} characters", htmlContent.length());

            log.info("Calling sendEmail method...");
            sendEmail(toEmail, "New Quiz Assignment - " + quizTitle, htmlContent);
            log.info("=== EMAIL SENT SUCCESSFULLY to: {} ===", toEmail);

            // Send success to Kafka
            kafkaTemplate.send("email-events", objectMapper.writeValueAsString(Map.of(
                    "type", "QUIZ_ASSIGNMENT_SENT",
                    "toEmail", toEmail,
                    "quizTitle", quizTitle,
                    "status", "SUCCESS"
            )));

        } catch (Exception e) {
            log.error("Failed to send quiz assignment email to {}: {}", toEmail, e.getMessage(), e);

            // Send failure to Kafka
            try {
                kafkaTemplate.send("email-events", objectMapper.writeValueAsString(Map.of(
                        "type", "QUIZ_ASSIGNMENT_FAILED",
                        "toEmail", toEmail,
                        "quizTitle", quizTitle,
                        "status", "FAILED",
                        "error", e.getMessage()
                )));
            } catch (Exception kafkaException) {
                log.warn("Failed to send Kafka message for quiz assignment failure: {}", kafkaException.getMessage());
            }
        }
    }

    private void sendEmail(String to, String subject, String htmlContent) throws MessagingException {
        log.info("=== Creating MimeMessage ===");
        log.info("From: {}, To: {}, Subject: {}", fromEmail, to, subject);
        
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        
        log.info("MimeMessage created and configured");

        // Add company logo inline if exists
        try {
            ClassPathResource logoResource = new ClassPathResource("templates/company_logo.png");
            if (logoResource.exists()) {
                helper.addInline("company-logo", logoResource);
                log.info("Company logo attached");
            } else {
                log.debug("Company logo not found, skipping");
            }
        } catch (Exception e) {
            log.warn("Could not attach company logo: {}", e.getMessage());
        }

        log.info("Sending email via JavaMailSender...");
        mailSender.send(message);
        log.info("=== Email sent successfully via JavaMailSender to {} ===", to);
    }
}
