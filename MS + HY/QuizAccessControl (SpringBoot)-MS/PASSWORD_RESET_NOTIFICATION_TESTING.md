# Password Reset Notification Testing Guide

## Issue Analysis
Based on your logs, the notification system **is working** but you may not be seeing it in your consumer. The logs show:
- ✅ Password reset request notification sent to superadmins
- However, there are `LEADER_NOT_AVAILABLE` warnings which may affect delivery

## Improvements Applied
1. **Primary Topic**: Now uses `email-events` topic (more reliable)
2. **Backup Notification**: Sends to `admin-notifications-topic` as backup
3. **Better Error Handling**: More detailed logging and error recovery
4. **Enhanced Payload**: Added actionRequired and urgency flags

## Testing Steps

### 1. Test the API Endpoint
```bash
curl -X POST http://localhost:8081/auth/request-password-reset \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com"}'
```

### 2. Monitor Kafka Messages
Check if messages are arriving in the topics:

#### Check email-events topic:
```bash
docker exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic email-events --from-beginning --timeout-ms 5000
```

#### Check admin-notifications-topic:
```bash
docker exec kafka kafka-console-consumer --bootstrap-server localhost:9092 --topic admin-notifications-topic --from-beginning --timeout-ms 5000
```

### 3. Check Your Application Logs
Look for these success messages:
- ✅ Password reset request notification sent via email-events topic
- ✅ Backup notification sent to admin-notifications-topic

## Expected Kafka Message Format
```json
{
  "type": "PASSWORD_RESET_REQUEST",
  "adminEmail": "admin@example.com",
  "adminName": "Admin Name",
  "requestId": "unique-request-token",
  "message": "Admin Admin Name (admin@example.com) has requested password reset",
  "timestamp": "2025-11-13T11:33:33.274Z",
  "actionRequired": true,
  "urgency": "MEDIUM"
}
```

## Troubleshooting

### If No Messages in Topics:
1. **Check Kafka Consumer**: Ensure your superadmin dashboard has a Kafka consumer running
2. **Verify Topic Access**: Make sure your consumer has access to both topics
3. **Restart Kafka Consumer**: Sometimes consumers need to be restarted to pick up new messages

### If Still Having Issues:
1. **Check Kafka Broker Health**:
   ```bash
   docker exec kafka kafka-broker-api-versions --bootstrap-server localhost:9092
   ```

2. **Monitor Topic Lag**:
   ```bash
   docker exec kafka kafka-consumer-groups --bootstrap-server localhost:9092 --list
   ```

3. **Test Manual Message**:
   ```bash
   echo '{"test": "message"}' | docker exec -i kafka kafka-console-producer --bootstrap-server localhost:9092 --topic email-events
   ```

## Consumer Setup for Superadmin Dashboard

### Example Consumer Configuration:
```java
@KafkaListener(topics = "email-events", groupId = "superadmin-dashboard")
public void handlePasswordResetRequest(ConsumerRecord<String, String> record) {
    try {
        ObjectMapper mapper = new ObjectMapper();
        Map<String, Object> message = mapper.readValue(record.value(), Map.class);
        
        if ("PASSWORD_RESET_REQUEST".equals(message.get("type"))) {
            // Show notification in superadmin dashboard
            String adminEmail = (String) message.get("adminEmail");
            String adminName = (String) message.get("adminName");
            String requestId = (String) message.get("requestId");
            
            // Add to dashboard notifications
            addToDashboardNotifications(adminEmail, adminName, requestId);
        }
    } catch (Exception e) {
        logger.error("Failed to process password reset request notification", e);
    }
}
```

## Success Indicators
✅ API call returns 200 with request details
✅ Logs show "✅ Password reset request notification sent via email-events topic"  
✅ Messages appear in kafka-console-consumer output
✅ Superadmin dashboard receives notifications
✅ Password reset request visible in MagicLink table with purpose "PASSWORD_RESET_REQUEST"

## Database Verification
```sql
SELECT ml.magic_link_id, u.email, u.full_name, mlp.purpose_key, ml.created_at, ml.expires_at
FROM magic_links ml
JOIN users u ON ml.user_id = u.user_id  
JOIN magic_link_purposes mlp ON ml.purpose_id = mlp.purpose_id
WHERE mlp.purpose_key = 'PASSWORD_RESET_REQUEST'
ORDER BY ml.created_at DESC;
```

This should show pending password reset requests from admins.