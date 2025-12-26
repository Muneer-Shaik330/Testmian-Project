package com.testmian.quiz_app.service;

import com.testmian.quiz_app.dto.QuizCompletionEmailDTO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnProperty(name = "app.kafka.enabled", havingValue = "true", matchIfMissing = true)
public class EmailConsumer {

    private static final Logger log = LoggerFactory.getLogger(EmailConsumer.class);

    private final EmailService emailService;

    @Value("${app.kafka.enabled:true}")
    private boolean kafkaEnabled;

    public EmailConsumer(EmailService emailService) {
        this.emailService = emailService;
        log.info("EmailConsumer initialized with EmailService: {}, Kafka enabled: {}", 
                emailService != null, kafkaEnabled);
    }

    @KafkaListener(topics = "${app.kafka.topic.email-notifications:email-notifications}", groupId = "quiz-notification-group")
    public void processQuizCompletionEmail(QuizCompletionEmailDTO emailData) {
        try {
            log.info("Kafka Consumer: Processing quiz completion email - Admin: {}, Candidate: {}, Quiz: {}", 
                     emailData.getAdminEmail(), emailData.getCandidateEmail(), emailData.getQuizTitle());

            emailService.sendQuizCompletionEmail(emailData);

            log.info("Kafka Consumer: Quiz completion email sent successfully");

        } catch (Exception e) {
            log.error("Kafka Consumer: Failed to process quiz completion email: {}", e.getMessage(), e);

            throw e; // Re-throw to let Kafka handle retry/dead letter
        }
    }
}
