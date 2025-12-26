package com.testmian.quiz_app.service;

import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Map;
import java.util.Properties;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.testmian.quiz_app.config.MailConfig;
import com.testmian.quiz_app.dto.InviteEmailPayload;

import jakarta.mail.Authenticator;
import jakarta.mail.Message;
import jakarta.mail.PasswordAuthentication;
import jakarta.mail.Session;
import jakarta.mail.Transport;
import jakarta.mail.internet.InternetAddress;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailConsumerService {

    @Autowired
    private MailConfig mailConfig;

    private final ObjectMapper mapper;

    public EmailConsumerService() {
        this.mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);
    }

    // ✅ 1️⃣ Listen for Admin Invitation
    @KafkaListener(topics = "invite-topic", groupId = "email-group")
    public void consumeInviteMessage(ConsumerRecord<String, String> record) {
        try {
            System.out.println("📩 Received Invite Message: " + record.value());

            InviteEmailPayload payload = mapper.readValue(record.value(), InviteEmailPayload.class);

            String template = Files.readString(Paths.get("src/main/resources/templates/invite-email-template.html"));
            template = template.replace("{{fullName}}", payload.getFullName())
                               .replace("{{magicToken}}", payload.getMagicToken());

            sendEmail(payload.getEmail(), "🎉 Admin Invitation", template, true);

        } catch (Exception e) {
            System.out.println("⚠️ Kafka consumer error (Kafka may not be running): " + e.getMessage());
        }
    }
    
    @KafkaListener(topics = "password-reset-topic", groupId = "email-group")
    public void consumePasswordResetMessage(ConsumerRecord<String, String> record) {
        try {
            System.out.println("📩 Received Password Reset Request: " + record.value());

            ObjectMapper mapper = new ObjectMapper();
            mapper.registerModule(new JavaTimeModule());
            mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

            Map<String, Object> payload = mapper.readValue(
                    record.value(),
                    new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}
            );

            // ✅ Load HTML Template
            String template = Files.readString(
                    Paths.get("src/main/resources/templates/password-reset-template.html")
            );

            // ✅ Replace placeholders with actual values
            template = template.replace("{{fullName}}", payload.get("fullName").toString())
                               .replace("{{magicToken}}", payload.get("magicToken").toString());

            String subject = "🔐 Password Reset Request";

            // ✅ Send as HTML email
            sendEmail(payload.get("email").toString(), subject, template, true);

        } catch (Exception e) {
            System.out.println("⚠️ Kafka consumer error (Kafka may not be running): " + e.getMessage());
        }
    }

    // 🆕 NEW: Listen for email-events (including password reset request notifications)
    @KafkaListener(topics = "email-events", groupId = "email-group")
    public void consumeEmailEvents(ConsumerRecord<String, String> record) {
        try {
            System.out.println("📩 Received Email Event: " + record.value());

            Map<String, Object> payload = mapper.readValue(
                    record.value(),
                    new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}
            );

            // Get event type with null check
            String type = payload.get("type") != null ? payload.get("type").toString() : null;
            if (type == null) {
                System.out.println("⚠️ Invalid email event: Missing 'type' field");
                return;
            }

            // Handle different email field names with null checks
            String email = null;
            Object emailObj = payload.get("email");
            if (emailObj != null) {
                email = emailObj.toString();
            } else {
                Object toEmailObj = payload.get("toEmail");
                if (toEmailObj != null) {
                    email = toEmailObj.toString();
                }
            }
            
            if (email == null) {
                System.out.println("⚠️ Invalid email event: Missing email field (tried 'email' and 'toEmail')");
                return;
            }

            // Get fullName with null check (optional field)
            String fullName = null;
            Object fullNameObj = payload.get("fullName");
            if (fullNameObj != null) {
                fullName = fullNameObj.toString();
            }
            
            // Get admin details from payload with null checks
            String adminName = (String) payload.get("adminName");
            String adminEmail = (String) payload.get("adminEmail");
            String requestId = (String) payload.get("magicToken");

            if ("PASSWORD_RESET_REQUEST_NOTIFICATION".equals(type) || "ADMIN_PASSWORD_RESET_REQUEST".equals(type)) {
                // Send password reset request notification to superadmin
                String subject = "🔔 Password Reset Request Notification";
                String message = String.format(
                    "Dear %s,\n\n" +
                    "An admin has requested a password reset and requires your approval.\n\n" +
                    "Admin Details:\n" +
                    "Name: %s\n" +
                    "Email: %s\n" +
                    "Request ID: %s\n\n" +
                    "Please review this request in your dashboard and approve if appropriate.\n\n" +
                    "Best regards,\n" +
                    "Quiz Access Control System",
                    fullName != null ? fullName : "Admin",
                    adminName != null ? adminName : "N/A",
                    adminEmail != null ? adminEmail : "N/A",
                    requestId != null ? requestId : "N/A"
                );

                sendEmail(email, subject, message, false);
                System.out.println("✅ Password reset notification email sent to: " + email);

            } else if ("INVITE".equals(type)) {
                // Handle admin invitations
                String template = Files.readString(Paths.get("src/main/resources/templates/invite-email-template.html"));
                String magicToken = payload.get("magicToken") != null ? payload.get("magicToken").toString() : "N/A";
                template = template.replace("{{fullName}}", fullName != null ? fullName : "User")
                                   .replace("{{magicToken}}", magicToken);

                sendEmail(email, "🎉 Admin Invitation", template, true);
                System.out.println("✅ Admin invitation email sent to: " + email);

            } else if ("QUIZ_ASSIGNMENT_SENT".equals(type)) {
                // Handle quiz assignment notifications
                String quizTitle = payload.get("quizTitle") != null ? payload.get("quizTitle").toString() : "Unknown Quiz";
                String status = payload.get("status") != null ? payload.get("status").toString() : "Unknown";
                
                String subject = "📝 Quiz Assignment: " + quizTitle;
                String message = String.format(
                    "Dear %s,\n\n" +
                    "You have been assigned a new quiz:\n\n" +
                    "Quiz: %s\n" +
                    "Status: %s\n\n" +
                    "Please log in to your dashboard to start the quiz.\n\n" +
                    "Best regards,\n" +
                    "Quiz Management System",
                    fullName != null ? fullName : "User",
                    quizTitle,
                    status
                );

                sendEmail(email, subject, message, false);
                System.out.println("✅ Quiz assignment notification sent to: " + email);

            } else {
                System.out.println("ℹ️ Unknown email event type: " + type + " - Payload: " + record.value());
            }

        } catch (Exception e) {
            System.out.println("⚠️ Email consumer error: " + e.getMessage());
            e.printStackTrace();
        }
    }

    private void sendEmail(String recipient, String subject, String body, boolean isHtml) throws Exception {
        String senderEmail = mailConfig.getSenderEmail();
      String senderPassword = mailConfig.getSenderPassword();

      Properties props = new Properties();
      props.put("mail.smtp.auth", "true");
      props.put("mail.smtp.starttls.enable", "true");
      props.put("mail.smtp.host", "smtp.gmail.com");
      props.put("mail.smtp.port", "587");

      Session session = Session.getInstance(props, new Authenticator() {
          @Override
          protected PasswordAuthentication getPasswordAuthentication() {
              return new PasswordAuthentication(senderEmail, senderPassword);
          }
      });
        Message message = new MimeMessage(session);
        message.setFrom(new InternetAddress(senderEmail));
        message.setRecipients(Message.RecipientType.TO, InternetAddress.parse(recipient));
        message.setSubject(subject);
        
        if (isHtml) {
            message.setContent(body, "text/html; charset=utf-8");
        } else {
            message.setText(body);
        }

        Transport.send(message);
    }

}
