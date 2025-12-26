-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: testmian_quiz_app
-- ------------------------------------------------------
-- Server version	8.0.43


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `assignment_statuses`
--
USE testmian_quiz_app;
DROP TABLE IF EXISTS `assignment_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assignment_statuses` (
  `assignment_status_id` int NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  `description` text,
  PRIMARY KEY (`assignment_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assignment_statuses`
--

LOCK TABLES `assignment_statuses` WRITE;
/*!40000 ALTER TABLE `assignment_statuses` DISABLE KEYS */;
INSERT INTO `assignment_statuses` VALUES (1,'ASSIGNED','Quiz Assigned','Quiz assigned to candidate'),(2,'STARTED','Quiz Started','Candidate has started the quiz'),(3,'COMPLETED','Quiz Completed','Quiz completed successfully'),(4,'AUTO_SUBMITTED','Auto Submitted','Quiz auto-submitted due to timeout/violations'),(5,'EXPIRED','Assignment Expired','Quiz link has expired');
/*!40000 ALTER TABLE `assignment_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attempt_answers`
--

DROP TABLE IF EXISTS `attempt_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attempt_answers` (
  `answer_id` int NOT NULL AUTO_INCREMENT,
  `attempt_id` int NOT NULL,
  `question_id` int NOT NULL,
  `selected_option_id` int DEFAULT NULL,
  `is_correct` tinyint(1) DEFAULT NULL,
  `marks_obtained` float DEFAULT NULL,
  `answered_at` datetime DEFAULT NULL,
  PRIMARY KEY (`answer_id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `question_id` (`question_id`),
  KEY `selected_option_id` (`selected_option_id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attempt_answers`
--

LOCK TABLES `attempt_answers` WRITE;
/*!40000 ALTER TABLE `attempt_answers` DISABLE KEYS */;
INSERT INTO `attempt_answers` VALUES (1,1,4,13,1,1.5,'2025-10-28 20:00:33'),(2,1,5,15,1,1.5,'2025-10-28 20:02:14'),(3,2,3,12,1,1,'2025-10-28 20:24:49'),(4,2,1,1,1,1,'2025-10-28 20:56:08'),(5,3,4,13,1,1,'2025-10-29 13:49:12'),(6,3,1,2,0,0,'2025-10-29 13:49:56');
/*!40000 ALTER TABLE `attempt_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `log_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `role` varchar(50) NOT NULL,
  `action_type` varchar(100) NOT NULL,
  `entity_type` varchar(100) DEFAULT NULL,
  `entity_id` int DEFAULT NULL,
  `description` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(50) DEFAULT NULL,
  `device_info` varchar(255) DEFAULT NULL,
  `module_name` varchar(255) DEFAULT NULL,
  `new_value` varchar(255) DEFAULT NULL,
  `old_value` varchar(255) DEFAULT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `severity` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`log_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
INSERT INTO `audit_logs` VALUES (1,12,'Candidate','QUIZ_START','QuizAttempt',1,'Started quiz attempt','2025-10-28 19:57:18',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(2,12,'Candidate','ANSWER_SUBMIT','QuizAttempt',1,'Submitted answer for question 4','2025-10-28 20:00:33',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(3,12,'Candidate','ANSWER_SUBMIT','QuizAttempt',2,'Submitted answer for question 5','2025-10-28 20:02:14',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(4,12,'Candidate','QUIZ_SUBMIT','QuizAttempt',1,'Submitted quiz with score: 3.0','2025-10-28 20:04:12',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(5,12,'Candidate','SCORE_CALCULATE','QuizAttempt',1,'Calculated total score: 3.0 (2/2)','2025-10-28 20:04:12',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(6,12,'Candidate','SCORE_CALCULATE','QuizAttempt',2,'Calculated total score: 3.0 (2/2)','2025-10-28 20:07:51',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(7,12,'Candidate','QUIZ_START','QuizAttempt',2,'Started quiz attempt','2025-10-28 20:21:08',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(8,12,'Candidate','ANSWER_SUBMIT','QuizAttempt',3,'Submitted answer for question 3','2025-10-28 20:24:49',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(9,12,'Candidate','TIME_WARNING','QuizAttempt',2,'Time warning sent: 5 minutes remaining','2025-10-28 20:37:32',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(18,12,'Candidate','ANSWER_SUBMIT','QuizAttempt',4,'Submitted answer for question 1','2025-10-28 20:56:08',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(28,12,'Candidate','SCORE_CALCULATE','QuizAttempt',20,'Calculated total score: 2.0 (2/2)','2025-10-28 21:13:36',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(29,12,'Candidate','QUIZ_TIMEOUT','QuizAttempt',2,'Quiz auto-submitted due to timeout','2025-10-28 21:14:36',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(30,12,'Candidate','SCORE_CALCULATE','QuizAttempt',21,'Calculated total score: 2.0 (2/2)','2025-10-28 21:14:36',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(31,14,'Candidate','QUIZ_START','QuizAttempt',3,'Started quiz attempt','2025-10-29 13:38:52',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(32,14,'Candidate','ANSWER_SUBMIT','QuizAttempt',5,'Submitted answer for question 4','2025-10-29 13:49:12',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(33,14,'Candidate','TIME_WARNING','QuizAttempt',3,'Time warning sent: 5 minutes remaining','2025-10-29 13:49:55',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(34,14,'Candidate','ANSWER_SUBMIT','QuizAttempt',6,'Submitted answer for question 1','2025-10-29 13:49:56',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(35,14,'Candidate','QUIZ_SUBMIT','QuizAttempt',3,'Submitted quiz with score: 1.0','2025-10-29 13:51:29',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO'),(36,14,'Candidate','SCORE_CALCULATE','QuizAttempt',22,'Calculated total score: 1.0 (1/2)','2025-10-29 13:51:29',NULL,NULL,'QUIZ_MODULE',NULL,NULL,NULL,'INFO');
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auth_methods`
--

DROP TABLE IF EXISTS `auth_methods`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auth_methods` (
  `auth_method_id` int NOT NULL AUTO_INCREMENT,
  `method_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`auth_method_id`),
  UNIQUE KEY `method_key` (`method_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auth_methods`
--

LOCK TABLES `auth_methods` WRITE;
/*!40000 ALTER TABLE `auth_methods` DISABLE KEYS */;
INSERT INTO `auth_methods` VALUES (1,'PASSWORD','Password Authentication'),(2,'MAGIC_LINK','Magic Link Authentication'),(3,'OAUTH','OAuth Authentication');
/*!40000 ALTER TABLE `auth_methods` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `auto_submit_reasons`
--

DROP TABLE IF EXISTS `auto_submit_reasons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `auto_submit_reasons` (
  `reason_id` int NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) DEFAULT NULL,
  `reason_key` varchar(255) NOT NULL,
  PRIMARY KEY (`reason_id`),
  UNIQUE KEY `UKp2dttj7ien6e7s7nyvedqlr74` (`reason_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `auto_submit_reasons`
--

LOCK TABLES `auto_submit_reasons` WRITE;
/*!40000 ALTER TABLE `auto_submit_reasons` DISABLE KEYS */;
INSERT INTO `auto_submit_reasons` VALUES (1,'Time Expired','TIME_UP'),(2,'Maximum Violations','MAX_VIOLATIONS'),(3,'System Error','SYSTEM_ERROR');
/*!40000 ALTER TABLE `auto_submit_reasons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_statuses`
--

DROP TABLE IF EXISTS `delivery_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_statuses` (
  `delivery_status_id` int NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`delivery_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `delivery_statuses`
--

LOCK TABLES `delivery_statuses` WRITE;
/*!40000 ALTER TABLE `delivery_statuses` DISABLE KEYS */;
INSERT INTO `delivery_statuses` VALUES (1,'PENDING','Delivery Pending'),(2,'SENT','Delivered Successfully'),(3,'DELIVERED','Delivered Successfully'),(4,'FAILED','Delivery Failed');
/*!40000 ALTER TABLE `delivery_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `difficulty_levels`
--

DROP TABLE IF EXISTS `difficulty_levels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `difficulty_levels` (
  `difficulty_id` int NOT NULL AUTO_INCREMENT,
  `difficulty_key` varchar(50) NOT NULL,
  `display_name` varchar(50) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`difficulty_id`),
  UNIQUE KEY `difficulty_key` (`difficulty_key`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `difficulty_levels`
--

LOCK TABLES `difficulty_levels` WRITE;
/*!40000 ALTER TABLE `difficulty_levels` DISABLE KEYS */;
INSERT INTO `difficulty_levels` VALUES (1,'EASY','Easy','2025-10-23 00:14:37',NULL),(2,'MEDIUM','Medium','2025-10-23 00:14:37',NULL),(3,'HARD','Hard','2025-10-23 00:14:37',NULL),(4,'very easy','Hard','2025-10-28 18:20:57',NULL),(5,'Very Hard','Complex','2025-10-29 15:11:42',NULL);
/*!40000 ALTER TABLE `difficulty_levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invite_statuses`
--

DROP TABLE IF EXISTS `invite_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invite_statuses` (
  `invite_status_id` int NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`invite_status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invite_statuses`
--

LOCK TABLES `invite_statuses` WRITE;
/*!40000 ALTER TABLE `invite_statuses` DISABLE KEYS */;
INSERT INTO `invite_statuses` VALUES (1,'PENDING','Invitation Pending'),(2,'ACCEPTED','Invitation Accepted'),(3,'EXPIRED','Invitation Expired'),(4,'ACTIVATED','Invitation Activated');
/*!40000 ALTER TABLE `invite_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `magic_link_purposes`
--

DROP TABLE IF EXISTS `magic_link_purposes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `magic_link_purposes` (
  `purpose_id` int NOT NULL AUTO_INCREMENT,
  `purpose_key` varchar(50) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`purpose_id`),
  UNIQUE KEY `purpose_key` (`purpose_key`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `magic_link_purposes`
--

LOCK TABLES `magic_link_purposes` WRITE;
/*!40000 ALTER TABLE `magic_link_purposes` DISABLE KEYS */;
INSERT INTO `magic_link_purposes` VALUES (1,'ACTIVATE_ADMIN','Admin activation'),(2,'LOGIN','User login'),(3,'REGISTRATION','User registration'),(4,'RESET_PASSWORD','Password reset'),(5,'INVITE','Admin invitation');
/*!40000 ALTER TABLE `magic_link_purposes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `magic_links`
--

DROP TABLE IF EXISTS `magic_links`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `magic_links` (
  `magic_link_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `token_hash` varchar(255) DEFAULT NULL,
  `purpose_id` bigint DEFAULT '2',
  `expires_at` datetime NOT NULL,
  `used` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `used_at` datetime DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  `delivery_status_id` int DEFAULT '1',
  PRIMARY KEY (`magic_link_id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `user_id` (`user_id`),
  KEY `purpose_id` (`purpose_id`),
  KEY `delivery_status_id` (`delivery_status_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `magic_links`
--

LOCK TABLES `magic_links` WRITE;
/*!40000 ALTER TABLE `magic_links` DISABLE KEYS */;
INSERT INTO `magic_links` VALUES (1,9,'b0586fc3-2ec3-4b1c-9e97-a6424bbf2da3',5,'2025-10-29 22:14:01',0,'2025-10-28 22:14:01',NULL,NULL,2),(2,10,'727e4545-ac8d-44c6-8230-28b2d1b0d9ed',5,'2025-10-29 22:23:05',0,'2025-10-28 22:23:05',NULL,NULL,2),(3,11,'8lzmkxyMVp8zDWq/+qtulxSnmlCAYWDiu9XPusEsNmY=',2,'2025-10-29 19:23:36',0,'2025-10-28 19:23:36',NULL,NULL,1),(4,12,'61Yc2F18CGM0aFfvSCOLTcO/CzZDDSv3jBOq3/HnGg4=',2,'2025-10-29 19:26:46',1,'2025-10-28 19:26:46',NULL,NULL,1),(5,14,'YEkmG0124tTAASl59crR2d3GGi74tOB1AapSdPOJCSM=',2,'2025-10-30 11:06:12',0,'2025-10-29 11:06:12',NULL,NULL,1),(6,14,'j9KArGcjiUtdQ4b7mmsUn7zSooBmr7j9zbiRe+Ld7I4=',2,'2025-10-30 11:18:37',1,'2025-10-29 11:18:37',NULL,NULL,1),(7,14,'oGVennN+0YOUO3o6I9jCgpHtil9eKpstQamK9Z4vo/M=',2,'2025-10-30 13:27:08',1,'2025-10-29 13:27:08',NULL,NULL,1),(8,16,'cdf0c7ca-774d-4413-a093-d21ae40f9f52',5,'2025-10-30 20:17:07',0,'2025-10-29 20:17:07',NULL,NULL,2),(9,17,'6ff0c76c-76a6-4534-9e5d-5fa24776b2b3',5,'2025-10-30 20:18:28',0,'2025-10-29 20:18:28',NULL,NULL,2),(10,17,'f6beb43d-843d-4136-9b56-1b50479e508b',4,'2025-10-30 20:28:09',1,'2025-10-29 20:28:09',NULL,'127.0.0.1',2);
/*!40000 ALTER TABLE `magic_links` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_types`
--

DROP TABLE IF EXISTS `notification_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_types` (
  `notification_type_id` int NOT NULL AUTO_INCREMENT,
  `type_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`notification_type_id`),
  UNIQUE KEY `type_key` (`type_key`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_types`
--

LOCK TABLES `notification_types` WRITE;
/*!40000 ALTER TABLE `notification_types` DISABLE KEYS */;
INSERT INTO `notification_types` VALUES (1,'QUIZ_ASSIGNED','Quiz Assignment Notification'),(2,'QUIZ_COMPLETED','Quiz Completion Notification'),(3,'QUIZ_AUTO_SUBMITTED','Quiz Auto-Submitted Notification'),(4,'VIOLATION_WARNING','Violation Warning'),(5,'QUIZ_STARTED','Quiz Started Notification'),(6,'SYSTEM_ALERT','System Alert');
/*!40000 ALTER TABLE `notification_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `notification_id` bigint NOT NULL AUTO_INCREMENT,
  `recipient_id` bigint NOT NULL,
  `notification_type_id` bigint NOT NULL,
  `message` text,
  `delivery_status_id` int DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `recipient_id` (`recipient_id`),
  KEY `notification_type_id` (`notification_type_id`),
  KEY `delivery_status_id` (`delivery_status_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `policy_statuses`
--

DROP TABLE IF EXISTS `policy_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `policy_statuses` (
  `policy_status_id` int NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) DEFAULT NULL,
  `status_key` varchar(255) NOT NULL,
  PRIMARY KEY (`policy_status_id`),
  UNIQUE KEY `UK12w3tbub4gi8abut2355f2ur5` (`status_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `policy_statuses`
--

LOCK TABLES `policy_statuses` WRITE;
/*!40000 ALTER TABLE `policy_statuses` DISABLE KEYS */;
INSERT INTO `policy_statuses` VALUES (1,'Active','Active'),(2,'Suspended','Suspended'),(3,'Violated','Violated');
/*!40000 ALTER TABLE `policy_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `policy_violation_types`
--

DROP TABLE IF EXISTS `policy_violation_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `policy_violation_types` (
  `violation_type_id` int NOT NULL AUTO_INCREMENT,
  `description` text,
  `display_name` varchar(255) DEFAULT NULL,
  `violation_key` varchar(255) NOT NULL,
  `severity_id` int DEFAULT NULL,
  PRIMARY KEY (`violation_type_id`),
  UNIQUE KEY `UKhfi495sufho2ei9tcyc8hm046` (`violation_key`),
  KEY `FKqgbep8ah2hsbo9mtp0fhllix9` (`severity_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `policy_violation_types`
--

LOCK TABLES `policy_violation_types` WRITE;
/*!40000 ALTER TABLE `policy_violation_types` DISABLE KEYS */;
INSERT INTO `policy_violation_types` VALUES (1,'Candidate switched browser tabs','Tab Switching','TAB_SWITCH',2),(2,'Browser window was minimized','Browser Minimized','BROWSER_MINIMIZE',1),(3,'Quiz opened on multiple devices','Multiple Devices','MULTI_DEVICE',4),(4,'Copy or paste operation detected','Copy/Paste Detected','COPY_PASTE',3),(5,'Right-click context menu accessed','Right Click','RIGHT_CLICK',1),(6,'Browser developer tools opened','Developer Tools','DEV_TOOLS',3),(7,'Timer warning issued','Time Warning','TIME_WARNING',2),(8,'Quiz timed out and auto-submitted','Quiz Timeout','QUIZ_TIMEOUT',4);
/*!40000 ALTER TABLE `policy_violation_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `question_categories`
--

DROP TABLE IF EXISTS `question_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `question_categories` (
  `category_id` int NOT NULL AUTO_INCREMENT,
  `category_name` varchar(100) NOT NULL,
  `description` text,
  `created_by` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `category_name` (`category_name`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `question_categories`
--

LOCK TABLES `question_categories` WRITE;
/*!40000 ALTER TABLE `question_categories` DISABLE KEYS */;
INSERT INTO `question_categories` VALUES (1,'Java Basics','Covers basic Java concepts',1,'2025-10-23 00:14:37',NULL,NULL,NULL,NULL),(2,'Java Advanced','Advanced Java topics',1,'2025-10-23 00:14:37',NULL,NULL,NULL,NULL),(3,'Database','Database concepts',1,'2025-10-23 00:14:37',NULL,NULL,NULL,NULL),(4,'General Knowledge','General knowledge questions',1,'2025-10-26 23:18:29',NULL,NULL,NULL,NULL),(5,'Programming','Programming related questions',1,'2025-10-26 23:18:29',NULL,NULL,NULL,NULL),(6,'Mathematics','Mathematics questions',1,'2025-10-26 23:18:29',NULL,NULL,NULL,NULL),(7,'hindi',NULL,NULL,'2025-10-28 18:19:25',NULL,NULL,NULL,NULL),(8,'Sanskrits',NULL,NULL,'2025-10-29 07:20:05','2025-10-29 15:06:38',NULL,NULL,NULL),(9,'biology',NULL,NULL,'2025-10-29 15:05:39','2025-10-29 15:08:28',NULL,NULL,NULL),(10,'Java',NULL,NULL,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL),(11,'React',NULL,NULL,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `question_categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `question_options`
--

DROP TABLE IF EXISTS `question_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `question_options` (
  `option_id` int NOT NULL AUTO_INCREMENT,
  `question_id` int NOT NULL,
  `option_text` text NOT NULL,
  `is_correct` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  PRIMARY KEY (`option_id`),
  KEY `question_id` (`question_id`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `question_options`
--

LOCK TABLES `question_options` WRITE;
/*!40000 ALTER TABLE `question_options` DISABLE KEYS */;
INSERT INTO `question_options` VALUES (1,1,'extends',1,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(2,1,'implements',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(3,1,'inherits',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(4,1,'instanceof',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(5,2,'int',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(6,2,'float',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(7,2,'boolean',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(8,2,'string',1,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(9,3,'null',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(10,3,'0',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(11,3,'Depends on type',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(12,3,'No default value',1,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(13,4,'True',1,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(14,4,'False',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(15,5,'Python',1,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(16,5,'Java',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(17,5,'JavaScript',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(18,5,'C++',0,'2025-10-28 15:58:21',NULL,1,NULL,NULL,NULL),(19,4,'9',0,'2025-10-28 18:22:50',NULL,NULL,NULL,NULL,NULL),(20,8,'List',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(21,8,'Map',1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(22,8,'Set',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(23,8,'Queue',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(24,9,'Encapsulation',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(25,9,'Polymorphism',1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(26,9,'Abstraction',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(27,9,'Inheritance',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(28,10,'A CSS preprocessor',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(29,10,'JavaScript XML',1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(30,10,'JSON format',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(31,10,'React Router',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(32,11,'useContext',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(33,11,'useEffect',1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(34,11,'useState',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(35,11,'useReducer',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(36,12,'To manage state',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(37,12,'To memoize values',1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(38,12,'To handle side effects',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(39,12,'To fetch data',0,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL,NULL),(40,7,'9',0,'2025-10-29 15:20:51',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `question_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `question_types`
--

DROP TABLE IF EXISTS `question_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `question_types` (
  `question_type_id` int NOT NULL AUTO_INCREMENT,
  `type_key` varchar(50) NOT NULL,
  `display_name` varchar(100) NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`question_type_id`),
  UNIQUE KEY `type_key` (`type_key`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `question_types`
--

LOCK TABLES `question_types` WRITE;
/*!40000 ALTER TABLE `question_types` DISABLE KEYS */;
INSERT INTO `question_types` VALUES (1,'MULTIPLE_CHOICE','Multiple Choice','2025-10-23 00:14:37',NULL),(2,'TRUE_FALSE','True/False','2025-10-26 23:18:29',NULL),(3,'SHORT_ANSWER','Short Answer','2025-10-26 23:18:29',NULL),(4,'Short answer','short answer','2025-10-28 18:25:41',NULL),(5,'Essay','Essay','2025-10-29 15:13:29',NULL),(6,'mcq','MCQ','2025-10-29 15:18:30',NULL);
/*!40000 ALTER TABLE `question_types` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `questions`
--

DROP TABLE IF EXISTS `questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `questions` (
  `question_id` int NOT NULL AUTO_INCREMENT,
  `category_id` int NOT NULL,
  `question_type_id` int NOT NULL,
  `difficulty_id` int NOT NULL,
  `question_text` text NOT NULL,
  `created_by` int DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  PRIMARY KEY (`question_id`),
  KEY `category_id` (`category_id`),
  KEY `question_type_id` (`question_type_id`),
  KEY `difficulty_id` (`difficulty_id`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `questions`
--

LOCK TABLES `questions` WRITE;
/*!40000 ALTER TABLE `questions` DISABLE KEYS */;
INSERT INTO `questions` VALUES (1,1,1,1,'Which keyword is used to inherit a class in Java?',1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL),(2,1,1,1,'Which of these is not a Java primitive type?',1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL),(3,1,1,2,'What is the default value of a local variable?',1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL),(4,1,2,1,'The Earth is round. True or False?',1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL),(5,5,1,3,'Which programming language is known for its use in web development?',1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL),(6,5,1,1,'Who is the prime minister of India ?',NULL,1,'2025-10-28 18:24:11',NULL,NULL,NULL,NULL),(7,5,1,1,'Who is the prime minister of India ?',NULL,1,'2025-10-29 15:15:51',NULL,NULL,NULL,NULL),(8,10,6,2,'Which collection class allows key-value pairs?',NULL,1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL),(9,10,6,3,'Which concept allows the same method name with different parameters?',NULL,1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL),(10,11,6,1,'What is JSX?',NULL,1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL),(11,11,6,2,'Which hook is used for lifecycle methods in functional components?',NULL,1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL),(12,11,6,3,'What is the purpose of useMemo hook?',NULL,1,'2025-10-29 15:18:30',NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_assignments`
--

DROP TABLE IF EXISTS `quiz_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_assignments` (
  `assignment_id` int NOT NULL AUTO_INCREMENT,
  `quiz_id` int NOT NULL,
  `candidate_id` int NOT NULL,
  `unique_link` varchar(255) NOT NULL,
  `expires_at` datetime DEFAULT NULL,
  `assignment_status_id` int DEFAULT '1',
  `assigned_by` int DEFAULT NULL,
  `assigned_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  `status` enum('Assigned','Started','Completed','Auto-Submitted','Expired') DEFAULT 'Assigned',
  PRIMARY KEY (`assignment_id`),
  UNIQUE KEY `unique_link` (`unique_link`),
  KEY `quiz_id` (`quiz_id`),
  KEY `candidate_id` (`candidate_id`),
  KEY `assignment_status_id` (`assignment_status_id`),
  KEY `assigned_by` (`assigned_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_assignments`
--

LOCK TABLES `quiz_assignments` WRITE;
/*!40000 ALTER TABLE `quiz_assignments` DISABLE KEYS */;
INSERT INTO `quiz_assignments` VALUES (1,1,4,'quiz-alice-001',NULL,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,'Assigned'),(2,1,5,'quiz-bob-001',NULL,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,'Assigned'),(3,2,6,'quiz-charlie-002',NULL,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,'Assigned'),(4,2,7,'quiz-diana-002',NULL,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,'Assigned'),(5,2,12,'c626f9dd-b239-47c6-9145-8a92906e196b','2025-11-04 19:29:32',3,NULL,'2025-10-28 19:29:32','2025-10-28 19:29:32',NULL,NULL,NULL,'Assigned'),(6,1,12,'5d8e87da-f279-44c0-a977-f9df50f73e83','2025-11-04 20:13:01',4,NULL,'2025-10-28 20:13:01','2025-10-28 20:13:01',NULL,NULL,NULL,'Assigned'),(7,3,12,'6d0a1264-54bd-4499-aa96-4f5315d2c658','2025-11-05 10:55:29',1,NULL,'2025-10-29 10:55:29','2025-10-29 10:55:29',NULL,NULL,NULL,'Assigned'),(8,3,14,'a718d315-df2f-4e6a-9460-dfa6ffe574a1','2025-11-05 12:40:30',3,NULL,'2025-10-29 12:40:30','2025-10-29 12:40:30',NULL,NULL,NULL,'Assigned');
/*!40000 ALTER TABLE `quiz_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_attempts`
--

DROP TABLE IF EXISTS `quiz_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_attempts` (
  `attempt_id` int NOT NULL AUTO_INCREMENT,
  `assignment_id` int NOT NULL,
  `session_id` int DEFAULT NULL,
  `start_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `end_time` datetime DEFAULT NULL,
  `total_score` float DEFAULT NULL,
  `auto_submitted` tinyint(1) DEFAULT '0',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `violation_count` int DEFAULT '0',
  `warning_count` int DEFAULT '0',
  `auto_submit_reason_id` int DEFAULT NULL,
  `policy_status_id` int DEFAULT '1',
  PRIMARY KEY (`attempt_id`),
  KEY `assignment_id` (`assignment_id`),
  KEY `session_id` (`session_id`),
  KEY `auto_submit_reason_id` (`auto_submit_reason_id`),
  KEY `policy_status_id` (`policy_status_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_attempts`
--

LOCK TABLES `quiz_attempts` WRITE;
/*!40000 ALTER TABLE `quiz_attempts` DISABLE KEYS */;
INSERT INTO `quiz_attempts` VALUES (1,5,NULL,'2025-10-28 19:57:18','2025-10-28 20:03:12',3,0,'2025-10-28 19:57:18',NULL,0,0,NULL,1),(2,6,NULL,'2025-10-28 20:21:08','2025-10-28 21:14:20',2,1,'2025-10-28 20:21:08',NULL,0,0,NULL,1),(3,8,NULL,'2025-10-29 13:38:52','2025-10-29 13:50:28',1,0,'2025-10-29 13:38:52',NULL,0,0,NULL,1);
/*!40000 ALTER TABLE `quiz_attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_policies`
--

DROP TABLE IF EXISTS `quiz_policies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_policies` (
  `policy_id` int NOT NULL AUTO_INCREMENT,
  `auto_submit_on_multi_device` bit(1) DEFAULT b'1',
  `auto_submit_on_timer_expiry` bit(1) DEFAULT b'1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `max_warnings_before_auto_submit` int DEFAULT '3',
  `updated_at` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `quiz_id` int NOT NULL,
  PRIMARY KEY (`policy_id`),
  KEY `created_by` (`created_by`),
  KEY `quiz_id` (`quiz_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_policies`
--

LOCK TABLES `quiz_policies` WRITE;
/*!40000 ALTER TABLE `quiz_policies` DISABLE KEYS */;
INSERT INTO `quiz_policies` VALUES (1,_binary '',_binary '','2025-10-28 15:58:21',3,NULL,1,1),(2,_binary '',_binary '','2025-10-28 15:58:21',2,NULL,1,2),(3,_binary '',_binary '','2025-10-28 15:58:21',3,NULL,1,3);
/*!40000 ALTER TABLE `quiz_policies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_questions`
--

DROP TABLE IF EXISTS `quiz_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_questions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `quiz_id` int NOT NULL,
  `question_id` int NOT NULL,
  `marks` float DEFAULT '1',
  `question_order` int DEFAULT NULL,
  `deleted_at` datetime(6) DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quiz_id` (`quiz_id`),
  KEY `question_id` (`question_id`),
  CONSTRAINT `FKanfmgf6ksbdnv7ojb0pfve54q` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`quiz_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_questions`
--

LOCK TABLES `quiz_questions` WRITE;
/*!40000 ALTER TABLE `quiz_questions` DISABLE KEYS */;
INSERT INTO `quiz_questions` VALUES (1,1,1,1,NULL,NULL,NULL),(2,1,2,1,NULL,NULL,NULL),(3,1,3,1,NULL,NULL,NULL),(4,2,4,1.5,NULL,NULL,NULL),(5,2,5,1.5,NULL,NULL,NULL),(6,3,1,1,NULL,NULL,NULL),(7,3,4,1,NULL,NULL,NULL);
/*!40000 ALTER TABLE `quiz_questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_violations`
--

DROP TABLE IF EXISTS `quiz_violations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_violations` (
  `violation_id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `device_info` varchar(255) DEFAULT NULL,
  `ip_address` varchar(255) DEFAULT NULL,
  `is_critical` bit(1) DEFAULT b'0',
  `timestamp` datetime DEFAULT CURRENT_TIMESTAMP,
  `violation_description` text,
  `attempt_id` int NOT NULL,
  `candidate_id` int NOT NULL,
  `handled_action_id` int DEFAULT NULL,
  `violation_type_id` int NOT NULL,
  PRIMARY KEY (`violation_id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `candidate_id` (`candidate_id`),
  KEY `handled_action_id` (`handled_action_id`),
  KEY `violation_type_id` (`violation_type_id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_violations`
--

LOCK TABLES `quiz_violations` WRITE;
/*!40000 ALTER TABLE `quiz_violations` DISABLE KEYS */;
INSERT INTO `quiz_violations` VALUES (3,'2025-10-28 20:34:14','Chrome','192.168.1.100',_binary '\0','2025-10-28 20:34:14','Tab switch detected',2,12,1,1),(4,'2025-10-28 20:35:55','Chrome','192.168.1.100',_binary '\0','2025-10-28 20:35:55','Tab switch detected',2,12,1,1),(5,'2025-10-28 20:36:32',NULL,NULL,_binary '\0','2025-10-28 20:36:32','Quiz time warning: 5 minutes remaining',2,12,1,7),(26,'2025-10-28 21:12:36',NULL,NULL,_binary '','2025-10-28 21:12:36','Quiz auto-submitted due to timeout',2,12,1,8),(27,'2025-10-28 21:13:20','Chrome','192.168.1.100',_binary '\0','2025-10-28 21:13:20','Tab switch detected',2,12,1,1),(28,'2025-10-29 13:48:55',NULL,NULL,_binary '\0','2025-10-29 13:48:55','Quiz time warning: 5 minutes remaining',3,14,1,7),(29,'2025-10-29 13:53:11','Chrome','192.168.1.100',_binary '\0','2025-10-29 13:53:11','Tab switch detected',3,14,1,1);
/*!40000 ALTER TABLE `quiz_violations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_warnings`
--

DROP TABLE IF EXISTS `quiz_warnings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_warnings` (
  `warning_id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `is_final_warning` bit(1) DEFAULT b'0',
  `message` text NOT NULL,
  `timestamp` datetime DEFAULT CURRENT_TIMESTAMP,
  `warning_number` int NOT NULL,
  `attempt_id` int NOT NULL,
  `candidate_id` int NOT NULL,
  `violation_id` int DEFAULT NULL,
  PRIMARY KEY (`warning_id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `candidate_id` (`candidate_id`),
  KEY `violation_id` (`violation_id`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_warnings`
--

LOCK TABLES `quiz_warnings` WRITE;
/*!40000 ALTER TABLE `quiz_warnings` DISABLE KEYS */;
INSERT INTO `quiz_warnings` VALUES (3,'2025-10-28 20:34:14',_binary '\0','Warning 1: Tab switch detected [MODERATE SEVERITY]','2025-10-28 20:34:14',1,2,12,3),(4,'2025-10-28 20:35:55',_binary '\0','Warning 2: Tab switch detected [MODERATE SEVERITY]','2025-10-28 20:35:55',2,2,12,4),(5,'2025-10-28 20:36:32',_binary '\0','Warning 2: Quiz time warning: 5 minutes remaining [MODERATE SEVERITY]','2025-10-28 20:36:32',2,2,12,5),(26,'2025-10-28 21:12:36',_binary '','Warning 4: Quiz auto-submitted due to timeout [CRITICAL VIOLATION - IMMEDIATE ACTION REQUIRED]','2025-10-28 21:12:36',4,2,12,26),(27,'2025-10-28 21:13:20',_binary '','Warning 4: Tab switch detected [MODERATE SEVERITY]','2025-10-28 21:13:20',4,2,12,27),(28,'2025-10-29 13:48:55',_binary '\0','Warning 1: Quiz time warning: 5 minutes remaining [MODERATE SEVERITY]','2025-10-29 13:48:55',1,3,14,28),(29,'2025-10-29 13:53:11',_binary '\0','Warning 2: Tab switch detected [MODERATE SEVERITY]','2025-10-29 13:53:11',2,3,14,29);
/*!40000 ALTER TABLE `quiz_warnings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quizzes`
--

DROP TABLE IF EXISTS `quizzes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quizzes` (
  `quiz_id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text,
  `duration_minutes` int DEFAULT NULL,
  `difficulty_id` int DEFAULT NULL,
  `created_by` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `deleted_by` int DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `start_time` datetime DEFAULT NULL,
  PRIMARY KEY (`quiz_id`),
  KEY `difficulty_id` (`difficulty_id`),
  KEY `created_by` (`created_by`),
  KEY `updated_by` (`updated_by`),
  KEY `deleted_by` (`deleted_by`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quizzes`
--

LOCK TABLES `quizzes` WRITE;
/*!40000 ALTER TABLE `quizzes` DISABLE KEYS */;
INSERT INTO `quizzes` VALUES (1,'Updated Simple Quiz Title','Updated simple description',45,2,1,1,'2025-10-28 15:58:21','2025-10-29 15:28:43',NULL,1,NULL,NULL,NULL),(2,'Advanced Java Quiz','Advanced Java concepts',30,2,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL,NULL),(3,'General Knowledge Test','Test your general knowledge',15,1,1,1,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL,NULL),(4,'Sample Quiz','A sample quiz description',30,1,13,1,'2025-10-29 15:57:24',NULL,NULL,NULL,NULL,NULL,NULL),(5,'Simple Quiz','A sample quiz description',30,1,13,1,'2025-10-29 20:57:40',NULL,NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `quizzes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `role_id` int NOT NULL AUTO_INCREMENT,
  `role_name` varchar(50) NOT NULL,
  `description` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` varchar(50) DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `updated_by` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`role_id`),
  UNIQUE KEY `role_name` (`role_name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (1,'SUPERADMIN','Super Administrator with full access','2025-10-23 00:14:37',NULL,NULL,NULL),(2,'ADMIN','Administrator with management access','2025-10-26 23:18:29',NULL,NULL,NULL),(3,'CANDIDATE','Quiz candidate','2025-10-23 00:14:37',NULL,NULL,NULL);
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `scores`
--

DROP TABLE IF EXISTS `scores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `scores` (
  `score_id` int NOT NULL AUTO_INCREMENT,
  `attempt_id` int NOT NULL,
  `category_id` int DEFAULT NULL,
  `candidate_id` int NOT NULL,
  `candidate_name` varchar(150) DEFAULT NULL,
  `total_questions` int DEFAULT NULL,
  `correct_answers` int DEFAULT NULL,
  `score` float DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` int DEFAULT NULL,
  PRIMARY KEY (`score_id`),
  KEY `attempt_id` (`attempt_id`),
  KEY `category_id` (`category_id`),
  KEY `candidate_id` (`candidate_id`),
  KEY `created_by` (`created_by`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `scores`
--

LOCK TABLES `scores` WRITE;
/*!40000 ALTER TABLE `scores` DISABLE KEYS */;
INSERT INTO `scores` VALUES (1,1,NULL,12,'Samreen',2,2,3,'2025-10-28 20:04:12',NULL),(2,1,NULL,12,'Samreen',2,2,3,'2025-10-28 20:07:51',NULL),(20,2,NULL,12,'Samreen',2,2,2,'2025-10-28 21:13:36',NULL),(21,2,NULL,12,'Samreen',2,2,2,'2025-10-28 21:14:36',NULL),(22,3,NULL,14,'Muskan',2,1,1,'2025-10-29 13:51:29',NULL);
/*!40000 ALTER TABLE `scores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sessions`
--

DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `session_id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `jwt_token` text,
  `issued_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `expires_at` datetime NOT NULL,
  `last_activity_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `device_info` varchar(255) DEFAULT NULL,
  `ip_address` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`session_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sessions`
--

LOCK TABLES `sessions` WRITE;
/*!40000 ALTER TABLE `sessions` DISABLE KEYS */;
INSERT INTO `sessions` VALUES (1,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUl9BRE1JTiIsImlhdCI6MTc2MTY2NzE1NywiZXhwIjoxNzYxNzUzNTU3fQ.8L9whftxcgWZO2OzI1H7SAXBF562HZT9ND5_P8KlWVc','2025-10-28 21:29:17','2025-10-29 21:29:17',NULL,1,'Postman','127.0.0.1'),(2,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUl9BRE1JTiIsImlhdCI6MTc2MTY2Nzg5NywiZXhwIjoxNzYxNzU0Mjk3fQ.I7VMnOsbmcMoUGc-SohPio4HRMwBB7f0sbLRwP0orP4','2025-10-28 21:41:37','2025-10-29 21:41:37',NULL,1,'Postman','127.0.0.1'),(3,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUl9BRE1JTiIsInVzZXJJZCI6MSwiaWF0IjoxNzYxNjY4NDk4LCJleHAiOjE3NjE3NTQ4OTh9.PimP5ca97tvOAd9sh8moXU5JaLJz3GPHhllWSNsOqgI','2025-10-28 21:51:39','2025-10-29 21:51:39',NULL,1,'Postman','127.0.0.1'),(4,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUkFETUlOIiwidXNlcklkIjoxLCJpYXQiOjE3NjE2Njk1MjMsImV4cCI6MTc2MTc1NTkyM30.qXUv_uXO_A_XM4oeDJXj0Ca42Onr_vOH_J8EzmJZ8eE','2025-10-28 22:08:44','2025-10-29 22:08:44',NULL,1,'Postman','127.0.0.1'),(5,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUkFETUlOIiwidXNlcklkIjoxLCJpYXQiOjE3NjE2Njk3NjYsImV4cCI6MTc2MTc1NjE2Nn0.et6p5oQEjomdNRg2ds186kXxVMyvjHxzk9014rCkzI4','2025-10-28 22:12:46','2025-10-29 22:12:46',NULL,1,'Postman','127.0.0.1'),(6,1,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdXBlcmFkbWluQHRlc3RtaWFuLmNvbSIsInJvbGUiOiJTVVBFUkFETUlOIiwidXNlcklkIjoxLCJpYXQiOjE3NjE2NzAzNTMsImV4cCI6MTc2MTc1Njc1M30.Uu3XqDvDf75wLcLtASd-wV205natDxJZY8_BU0RCKBE','2025-10-28 22:22:34','2025-10-29 22:22:34',NULL,1,'Postman','127.0.0.1'),(7,10,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJJc2hpdGFAZ21haWwuY29tIiwicm9sZSI6IkFETUlOIiwidXNlcklkIjoxMCwiaWF0IjoxNzYxNjczMjkyLCJleHAiOjE3NjE3NTk2OTJ9.YJDtts3UKQtpMGu3peXPZgA4sVciuYzZaR2DyQELoP0','2025-10-28 23:11:33','2025-10-29 23:11:33',NULL,1,'Postman','127.0.0.1'),(8,13,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJtdW5lZXJAZ21haWwuY29tIiwicm9sZSI6IlNVUEVSQURNSU4iLCJ1c2VySWQiOjEzLCJpYXQiOjE3NjE3MjIyOTMsImV4cCI6MTc2MTgwODY5M30.qHm4GBTheoP80wzKRQono9cwIe7TU9ojZXmeFJCrqTQ','2025-10-29 12:48:13','2025-10-30 12:48:13',NULL,1,'Postman','127.0.0.1'),(9,13,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJtdW5lZXJAZ21haWwuY29tIiwicm9sZSI6IlNVUEVSQURNSU4iLCJ1c2VySWQiOjEzLCJpYXQiOjE3NjE3MzA1NjQsImV4cCI6MTc2MTgxNjk2NH0.Q-_bx87j9Q9m9DUP907ZY5MTKa6V99uypKY9O_83FP4','2025-10-29 15:06:05','2025-10-30 15:06:05',NULL,1,'Postman','127.0.0.1'),(10,13,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJtdW5lZXJAZ21haWwuY29tIiwicm9sZSI6IlNVUEVSQURNSU4iLCJ1c2VySWQiOjEzLCJpYXQiOjE3NjE3MzA5ODIsImV4cCI6MTc2MTgxNzM4Mn0.MSsiFhwZFclFIgHT0I3uCDq4qV0-J_SxyK_4RXkM2GE','2025-10-29 15:13:03','2025-10-30 15:13:03',NULL,1,'Postman','127.0.0.1'),(11,13,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJtdW5lZXJAZ21haWwuY29tIiwicm9sZSI6IlNVUEVSQURNSU4iLCJ1c2VySWQiOjEzLCJpYXQiOjE3NjE3MzI0NzIsImV4cCI6MTc2MTgxODg3Mn0.OvBOrnkDwhR4cug2PBEFONJL9TD6zQpgb1Y-0lWRnJo','2025-10-29 15:37:53','2025-10-30 15:37:53',NULL,1,'Postman','127.0.0.1'),(12,15,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJyYW1AZ21haWwuY29tIiwicm9sZSI6IlNVUEVSQURNSU4iLCJ1c2VySWQiOjE1LCJpYXQiOjE3NjE3NDkxMDgsImV4cCI6MTc2MTgzNTUwOH0.Tfv-cjd76OzLUe70_IG-OsCJ27MjeHN9cO2DDugtZLI','2025-10-29 20:15:09','2025-10-30 20:15:09',NULL,1,'Postman','127.0.0.1');
/*!40000 ALTER TABLE `sessions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user_statuses`
--

DROP TABLE IF EXISTS `user_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_statuses` (
  `status_id` int NOT NULL AUTO_INCREMENT,
  `status_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`status_id`),
  UNIQUE KEY `status_key` (`status_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user_statuses`
--

LOCK TABLES `user_statuses` WRITE;
/*!40000 ALTER TABLE `user_statuses` DISABLE KEYS */;
INSERT INTO `user_statuses` VALUES (1,'INACTIVE','User Inactive'),(2,'ACTIVE','User Active'),(3,'SUSPENDED','User Suspended');
/*!40000 ALTER TABLE `user_statuses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `full_name` varchar(100) DEFAULT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  `auth_method_id` bigint NOT NULL,
  `is_invited` tinyint(1) DEFAULT '0',
  `invited_by` bigint DEFAULT NULL,
  `invite_status_id` int NOT NULL,
  `status_id` int NOT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `created_by` varchar(50) DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `updated_by` varchar(50) DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` bigint DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `invited_by` (`invited_by`),
  KEY `deleted_by` (`deleted_by`),
  KEY `auth_method_id` (`auth_method_id`),
  KEY `invite_status_id` (`invite_status_id`),
  KEY `status_id` (`status_id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,'Super Admin','superadmin@testmian.com','$2a$10$JxWJGTpvCgxAJD3THezNEuv68GRsGm0/jzbmqkcSdqc9OIl0KI/G6',1,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(2,2,'Admin User','admin@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',1,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(3,3,'John Doe','candidate@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',1,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(4,3,'Alice Johnson','alice@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',2,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(5,3,'Bob Smith','bob@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',2,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(6,3,'Charlie Brown','charlie@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',2,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(7,3,'Diana Prince','diana@testmian.com','$2a$10$TKh8H1.PfQx37YgCzwiKb.K2IxwC0jz14tH1OUl8mgYyURZiWcmu',2,0,NULL,2,2,'2025-10-28 15:58:21',NULL,NULL,NULL,NULL,NULL),(8,2,'Prajyot Yawalkar','prajyotyawalkar90@gmail.com',NULL,2,0,1,1,2,'2025-10-28 22:09:03','1','2025-10-28 22:09:03',NULL,NULL,NULL),(9,2,'Harsh','Harsh@gmail.com',NULL,2,0,1,1,2,'2025-10-28 22:14:01','1','2025-10-28 22:14:01',NULL,NULL,NULL),(10,2,'Ishita','Ishita@gmail.com','$2a$10$otJ.KfSlLj97blndovu3v.0bY00ZrkPhkmOYGSnci2hgftxvFyI2G',1,0,1,4,2,'2025-10-28 22:23:05','1','2025-10-28 22:36:11',NULL,NULL,NULL),(11,3,'Kajal','Kajal@gmail.com',NULL,1,0,NULL,2,2,'2025-10-28 19:06:47',NULL,'2025-10-28 19:06:47',NULL,NULL,NULL),(12,3,'Samreen','bhindersamreen02@gmail.com',NULL,1,0,NULL,2,2,'2025-10-28 19:26:31',NULL,'2025-10-28 19:26:31',NULL,NULL,NULL),(13,1,'Muneer','muneer@gmail.com','$2a$10$PSw/k2ii7/9KwA4VWARkj.q.JwpTV5LnMNf31K7X0anF82K/YOQf2',1,0,NULL,1,2,'2025-10-29 12:45:47',NULL,'2025-10-29 20:32:34','15',NULL,15),(14,3,'Muskan','muskan@gmail.com',NULL,1,0,NULL,2,2,'2025-10-29 10:58:49',NULL,'2025-10-29 10:58:49',NULL,NULL,NULL),(15,1,'Ram','ram@gmail.com','$2a$10$DIl6TvDH4giKsvrsuz7By.3X.HWQfhFd1WiVT581E73uaAMts/mS2',1,0,NULL,1,2,'2025-10-29 20:14:22',NULL,'2025-10-29 20:14:22',NULL,NULL,NULL),(16,2,'Anushka','anushka@gmail.com',NULL,2,0,1,1,2,'2025-10-29 20:17:07','1','2025-10-29 20:17:07',NULL,NULL,NULL),(17,2,'Anirudh','anirudh@gmail.com','$2a$10$fLOd8PkDTu6DWZ1coqMRV.CiiHFyKbP41SbGGA2sOAVO1b2n.63iq',1,0,15,4,2,'2025-10-29 20:18:28','15','2025-10-29 20:20:55',NULL,NULL,NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `violation_actions`
--

DROP TABLE IF EXISTS `violation_actions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `violation_actions` (
  `action_id` int NOT NULL AUTO_INCREMENT,
  `action_key` varchar(255) NOT NULL,
  `display_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`action_id`),
  UNIQUE KEY `UK39jp0284u0kss6p90p0pcw7bq` (`action_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `violation_actions`
--

LOCK TABLES `violation_actions` WRITE;
/*!40000 ALTER TABLE `violation_actions` DISABLE KEYS */;
INSERT INTO `violation_actions` VALUES (1,'WARNING','Issue Warning'),(2,'BLOCK','Block Access'),(3,'AUTO_SUBMIT','Auto Submit');
/*!40000 ALTER TABLE `violation_actions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `violation_severities`
--

DROP TABLE IF EXISTS `violation_severities`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `violation_severities` (
  `severity_id` int NOT NULL AUTO_INCREMENT,
  `display_name` varchar(255) DEFAULT NULL,
  `severity_key` varchar(255) NOT NULL,
  `description` text,
  PRIMARY KEY (`severity_id`),
  UNIQUE KEY `UKjqvhly1jfe5x68pm9ygpj64q3` (`severity_key`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `violation_severities`
--

LOCK TABLES `violation_severities` WRITE;
/*!40000 ALTER TABLE `violation_severities` DISABLE KEYS */;
INSERT INTO `violation_severities` VALUES (1,'Low','LOW','Minor violation that requires only a warning. Examples: browser minimize, right-click menu access. These are typically UI interactions that may be accidental.'),(2,'Medium','MEDIUM','Moderate violation that needs closer monitoring. Examples: tab switching, basic copy operations. These indicate potential cheating behavior that should be tracked.'),(3,'High','HIGH','Serious violation that may trigger auto-submit depending on policy. Examples: copy/paste operations, developer tools access. These are clear indicators of cheating attempts.'),(4,'Critical','CRITICAL','Severe violation requiring immediate auto-submit. Examples: multi-device access, quiz timeout. These violations pose significant security risks and require immediate termination.');
/*!40000 ALTER TABLE `violation_severities` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-10-29 21:13:47
