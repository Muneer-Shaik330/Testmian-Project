-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: quiz_service_db
-- ------------------------------------------------------
-- Server version	8.0.43

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS `quiz_service_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

-- Use the database
USE `quiz_service_db`;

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

DROP TABLE IF EXISTS `assignment_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assignment_statuses` (
  `assignment_status_id` bigint NOT NULL AUTO_INCREMENT,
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
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `log_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint DEFAULT NULL,
  `role` varchar(50) NOT NULL,
  `action_type` varchar(100) NOT NULL,
  `entity_type` varchar(100) DEFAULT NULL,
  `entity_id` bigint DEFAULT NULL,
  `description` text,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `ip_address` varchar(50) DEFAULT NULL,
  `device_info` varchar(255) DEFAULT NULL,
  `module_name` varchar(255) DEFAULT NULL,
  `new_value` varchar(255) DEFAULT NULL,
  `old_value` varchar(255) DEFAULT NULL,
  `session_id` varchar(255) DEFAULT NULL,
  `severity` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`log_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `audit_logs`
--

LOCK TABLES `audit_logs` WRITE;
/*!40000 ALTER TABLE `audit_logs` DISABLE KEYS */;
/*!40000 ALTER TABLE `audit_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `delivery_statuses`
--

DROP TABLE IF EXISTS `delivery_statuses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `delivery_statuses` (
  `delivery_status_id` bigint NOT NULL AUTO_INCREMENT,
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
  `difficulty_id` bigint NOT NULL AUTO_INCREMENT,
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
INSERT INTO `difficulty_levels` VALUES (1,'EASY','Easy','2025-11-10 21:26:35',NULL),(2,'MEDIUM','Medium','2025-11-10 21:26:35',NULL),(3,'HARD','Hard','2025-11-10 21:26:35',NULL),(4,'VERY_EASY','Very Easy','2025-11-10 21:26:35',NULL),(5,'VERY_HARD','Very Hard','2025-11-10 21:26:35',NULL);
/*!40000 ALTER TABLE `difficulty_levels` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notification_types`
--

DROP TABLE IF EXISTS `notification_types`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notification_types` (
  `notification_type_id` bigint NOT NULL AUTO_INCREMENT,
  `type_key` varchar(50) NOT NULL,
  `display_name` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`notification_type_id`),
  UNIQUE KEY `type_key` (`type_key`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notification_types`
--

LOCK TABLES `notification_types` WRITE;
/*!40000 ALTER TABLE `notification_types` DISABLE KEYS */;
INSERT INTO `notification_types` VALUES (1,'QUIZ_ASSIGNED','Quiz Assignment Notification'),(2,'QUIZ_STARTED','Quiz Started Notification'),(3,'QUIZ_COMPLETED','Quiz Completion Notification');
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
  `delivery_status_id` bigint DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`notification_id`),
  KEY `notification_type_id` (`notification_type_id`),
  KEY `delivery_status_id` (`delivery_status_id`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`notification_type_id`) REFERENCES `notification_types` (`notification_type_id`),
  CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`delivery_status_id`) REFERENCES `delivery_statuses` (`delivery_status_id`)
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
-- Table structure for table `quiz_assignments`
--

DROP TABLE IF EXISTS `quiz_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_assignments` (
  `assignment_id` bigint NOT NULL AUTO_INCREMENT,
  `quiz_id` bigint NOT NULL,
  `candidate_id` bigint NOT NULL,
  `expires_at` datetime DEFAULT NULL,
  `assignment_status_id` bigint DEFAULT '1',
  `assigned_by` bigint DEFAULT NULL,
  `assigned_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  `deleted_by` bigint DEFAULT NULL,
  `status` enum('Assigned','Started','Completed','Auto-Submitted','Expired') DEFAULT 'Assigned',
  PRIMARY KEY (`assignment_id`),
  KEY `quiz_id` (`quiz_id`),
  KEY `candidate_id` (`candidate_id`),
  KEY `assignment_status_id` (`assignment_status_id`),
  CONSTRAINT `quiz_assignments_ibfk_1` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`quiz_id`),
  CONSTRAINT `quiz_assignments_ibfk_2` FOREIGN KEY (`assignment_status_id`) REFERENCES `assignment_statuses` (`assignment_status_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_assignments`
--

LOCK TABLES `quiz_assignments` WRITE;
/*!40000 ALTER TABLE `quiz_assignments` DISABLE KEYS */;
INSERT INTO `quiz_assignments` VALUES (1,1,4,'2025-11-18 04:46:28',1,1,'2025-11-11 04:46:28','2025-11-13 10:33:49',NULL,1,NULL,'Assigned'),(2,1,4,'2025-11-18 13:32:59',1,1,'2025-11-11 13:32:59','2025-11-11 13:32:59',NULL,NULL,NULL,'Assigned'),(3,1,8,'2025-11-20 08:54:59',1,1,'2025-11-13 08:54:59','2025-11-13 08:54:59',NULL,NULL,NULL,'Assigned'),(4,1,8,'2025-11-20 08:58:48',1,1,'2025-11-13 08:58:48','2025-11-13 08:58:48',NULL,NULL,NULL,'Assigned'),(5,1,8,'2025-11-20 09:38:54',1,1,'2025-11-13 09:38:54','2025-11-13 09:38:54',NULL,NULL,NULL,'Assigned'),(6,1,8,'2025-11-20 09:54:33',1,1,'2025-11-13 09:54:33','2025-11-13 09:54:33',NULL,NULL,NULL,'Assigned'),(7,1,8,'2025-11-20 10:08:32',4,1,'2025-11-13 10:08:32','2025-11-15 07:21:30',NULL,NULL,NULL,'Assigned'),(8,1,9,'2025-11-21 14:27:39',3,1,'2025-11-14 14:27:39','2025-11-15 05:40:51',NULL,NULL,NULL,'Assigned'),(9,1,12,'2025-11-22 10:04:58',1,1,'2025-11-15 10:04:58','2025-11-15 10:04:58',NULL,NULL,NULL,'Assigned'),(10,1,13,'2025-11-22 10:15:08',4,1,'2025-11-15 10:15:08','2025-11-15 13:22:26',NULL,NULL,NULL,'Assigned'),(11,1,14,'2025-11-22 16:12:11',1,1,'2025-11-15 16:12:11','2025-11-15 20:55:53',NULL,NULL,NULL,'Assigned'),(12,1,15,'2025-11-22 21:12:34',4,1,'2025-11-15 21:12:34','2025-11-15 21:41:28',NULL,NULL,NULL,'Assigned'),(13,1,16,'2025-11-23 07:26:37',4,1,'2025-11-16 07:26:37','2025-11-16 09:29:53',NULL,NULL,NULL,'Assigned'),(14,1,17,'2025-11-23 11:30:14',4,1,'2025-11-16 11:30:15','2025-11-16 11:37:14',NULL,NULL,NULL,'Assigned'),(15,1,18,'2025-11-23 12:14:16',4,1,'2025-11-16 12:14:16','2025-11-16 12:19:06',NULL,NULL,NULL,'Assigned'),(16,1,19,'2025-11-23 16:02:59',2,1,'2025-11-16 16:02:59','2025-11-16 16:04:08',NULL,NULL,NULL,'Assigned'),(17,1,20,'2025-11-23 16:09:59',2,1,'2025-11-16 16:10:00','2025-11-16 16:11:09',NULL,NULL,NULL,'Assigned'),(18,1,21,'2025-11-23 16:23:37',2,1,'2025-11-16 16:23:37','2025-11-16 16:24:54',NULL,NULL,NULL,'Assigned'),(19,1,22,'2025-11-23 16:36:10',2,1,'2025-11-16 16:36:10','2025-11-16 16:56:43',NULL,NULL,NULL,'Assigned'),(20,1,23,'2025-11-23 17:03:58',2,1,'2025-11-16 17:03:58','2025-11-16 17:07:59',NULL,NULL,NULL,'Assigned'),(21,1,24,'2025-11-23 17:25:37',2,1,'2025-11-16 17:25:37','2025-11-16 17:29:15',NULL,NULL,NULL,'Assigned'),(22,1,25,'2025-11-23 17:56:40',2,1,'2025-11-16 17:56:40','2025-11-16 17:58:36',NULL,NULL,NULL,'Assigned'),(23,1,26,'2025-11-23 18:31:31',4,1,'2025-11-16 18:31:31','2025-11-17 05:16:30',NULL,NULL,NULL,'Assigned'),(24,1,28,'2025-11-25 10:48:06',1,1,'2025-11-18 10:48:06','2025-11-18 10:48:06',NULL,NULL,NULL,'Assigned'),(25,1,29,'2025-11-25 16:19:40',1,6,'2025-11-18 16:19:40','2025-11-18 16:19:40',NULL,NULL,NULL,'Assigned');
/*!40000 ALTER TABLE `quiz_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quiz_questions`
--

DROP TABLE IF EXISTS `quiz_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quiz_questions` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quiz_id` bigint NOT NULL,
  `question_id` bigint NOT NULL,
  `marks` float DEFAULT '1',
  `question_order` int DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `quiz_id` (`quiz_id`),
  CONSTRAINT `quiz_questions_ibfk_1` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`quiz_id`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quiz_questions`
--

LOCK TABLES `quiz_questions` WRITE;
/*!40000 ALTER TABLE `quiz_questions` DISABLE KEYS */;
INSERT INTO `quiz_questions` VALUES (1,1,1,15,NULL,NULL,NULL),(2,1,3,1,NULL,NULL,NULL),(3,1,4,1,NULL,NULL,NULL),(4,1,5,1,NULL,NULL,NULL),(5,1,6,1,NULL,NULL,NULL),(6,1,7,1,NULL,NULL,NULL),(7,6,4,1,NULL,NULL,NULL),(8,6,5,1,NULL,NULL,NULL),(9,6,6,1,NULL,NULL,NULL),(10,6,7,1,NULL,NULL,NULL),(11,6,8,1,NULL,NULL,NULL),(12,6,9,1,NULL,NULL,NULL),(13,6,10,1,NULL,NULL,NULL),(14,6,11,1,NULL,NULL,NULL),(15,6,3,1,NULL,NULL,NULL),(16,6,12,1,NULL,NULL,NULL),(17,7,13,1,NULL,NULL,NULL),(18,7,14,1,NULL,NULL,NULL),(19,7,15,1,NULL,NULL,NULL),(20,7,16,1,NULL,NULL,NULL),(21,7,17,1,NULL,NULL,NULL),(22,7,18,1,NULL,NULL,NULL),(23,7,19,1,NULL,NULL,NULL),(24,7,20,1,NULL,NULL,NULL),(25,7,21,1,NULL,NULL,NULL),(26,7,22,1,NULL,NULL,NULL);
/*!40000 ALTER TABLE `quiz_questions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `quizzes`
--

DROP TABLE IF EXISTS `quizzes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `quizzes` (
  `quiz_id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `description` text,
  `duration_minutes` int DEFAULT NULL,
  `difficulty_id` bigint DEFAULT NULL,
  `created_by` bigint NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `updated_by` bigint DEFAULT NULL,
  `deleted_by` bigint DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `start_time` datetime DEFAULT NULL,
  PRIMARY KEY (`quiz_id`),
  KEY `difficulty_id` (`difficulty_id`),
  CONSTRAINT `quizzes_ibfk_1` FOREIGN KEY (`difficulty_id`) REFERENCES `difficulty_levels` (`difficulty_id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `quizzes`
--

LOCK TABLES `quizzes` WRITE;
/*!40000 ALTER TABLE `quizzes` DISABLE KEYS */;
INSERT INTO `quizzes` VALUES (1,'Java Programming Quiz',NULL,15,NULL,3,1,'2025-11-10 16:07:49','2025-11-18 19:32:19',NULL,6,NULL,NULL,NULL),(2,'C++ Programming Quiz','A comprehensive quiz on C++ programming fundamentals',60,2,11,1,'2025-11-13 08:46:07','2025-11-13 08:46:07',NULL,NULL,NULL,NULL,NULL),(3,'React',NULL,NULL,NULL,6,0,'2025-11-18 17:49:10','2025-11-18 18:14:32','2025-11-18 18:14:32',NULL,6,NULL,NULL),(4,'React',NULL,NULL,NULL,6,0,'2025-11-18 17:49:32','2025-11-18 18:21:42','2025-11-18 18:21:42',NULL,6,NULL,NULL),(5,'History','Test your History knowledge',5,NULL,6,1,'2025-11-18 17:53:44','2025-11-18 17:53:44',NULL,NULL,NULL,NULL,NULL),(6,'React',NULL,5,NULL,6,1,'2025-11-18 18:00:18','2025-11-18 18:00:18',NULL,NULL,NULL,NULL,NULL),(7,'Python & SQL',NULL,10,NULL,6,1,'2025-11-18 18:09:50','2025-11-18 18:09:50',NULL,NULL,NULL,NULL,NULL);
/*!40000 ALTER TABLE `quizzes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `magic_link_purposes`
--

DROP TABLE IF EXISTS `magic_link_purposes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `magic_link_purposes` (
  `purpose_id` bigint NOT NULL AUTO_INCREMENT,
  `purpose_key` varchar(50) NOT NULL,
  `description` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`purpose_id`),
  UNIQUE KEY `purpose_key` (`purpose_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `magic_link_purposes`
--

LOCK TABLES `magic_link_purposes` WRITE;
/*!40000 ALTER TABLE `magic_link_purposes` DISABLE KEYS */;
INSERT INTO `magic_link_purposes` VALUES (1,'QUIZ_ASSIGNMENT','Quiz Assignment');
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
  `token_hash` varchar(255) NOT NULL,
  `purpose_id` bigint NOT NULL,
  `expires_at` datetime NOT NULL,
  `used` tinyint(1) DEFAULT '0',
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `candidate_id` bigint NOT NULL,
  `quiz_id` bigint NOT NULL,
  PRIMARY KEY (`magic_link_id`),
  UNIQUE KEY `token_hash` (`token_hash`),
  KEY `candidate_id` (`candidate_id`),
  KEY `quiz_id` (`quiz_id`),
  KEY `purpose_id` (`purpose_id`),
  CONSTRAINT `magic_links_ibfk_purpose` FOREIGN KEY (`purpose_id`) REFERENCES `magic_link_purposes` (`purpose_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `magic_links`
--

LOCK TABLES `magic_links` WRITE;
/*!40000 ALTER TABLE `magic_links` DISABLE KEYS */;
/*!40000 ALTER TABLE `magic_links` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-20  8:28:14
