0	81	17:13:25	CREATE TABLE notifications (
   notification_id BIGINT AUTO_INCREMENT PRIMARY KEY,
   recipient_id BIGINT NOT NULL COMMENT 'Reference to auth_question_bank_db.users.user_id',
   notification_type_id BIGINT NOT NULL COMMENT 'Reference to notification_types',
   message TEXT COMMENT 'Notification message',
   delivery_status_id BIGINT DEFAULT 1 COMMENT 'Reference to delivery_statuses',
   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When notification was created',
   
   FOREIGN KEY (notification_type_id) REFERENCES notification_types(notification_type_id),
   FOREIGN KEY (delivery_status_id) REFERENCES delivery_statuses(delivery_status_id),
   INDEX idx_recipient_id (recipient_id),
   INDEX idx_notification_type_id (notification_type_id),
   INDEX idx_delivery_status_id (delivery_status_id)
 ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Notifications to be sent to users'	Error Code: 1824. Failed to open the referenced table 'notification_types'	0.000 sec