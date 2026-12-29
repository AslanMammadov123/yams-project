SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `companies`;
CREATE TABLE `companies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `description` text,
  `interview_language` enum('Turkish','English') DEFAULT NULL,
  `quota` int unsigned NOT NULL DEFAULT '0',
  `min_cgpa` decimal(3,2) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `user_id` (`user_id`),
  CONSTRAINT `companies_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `companies` (`id`, `user_id`, `name`, `description`, `interview_language`, `quota`, `min_cgpa`) VALUES (1, 6, 'Anka Yazılım', NULL, 'English', 2, NULL);
INSERT INTO `companies` (`id`, `user_id`, `name`, `description`, `interview_language`, `quota`, `min_cgpa`) VALUES (2, 7, 'Marmara Bank', NULL, 'English', 1, NULL);
INSERT INTO `companies` (`id`, `user_id`, `name`, `description`, `interview_language`, `quota`, `min_cgpa`) VALUES (3, 8, 'Toros Retail', NULL, 'Turkish', 2, NULL);
INSERT INTO `companies` (`id`, `user_id`, `name`, `description`, `interview_language`, `quota`, `min_cgpa`) VALUES (7, 20, 'Savunma Teknolojileri A.Ş.', NULL, 'English', 2, NULL);
INSERT INTO `companies` (`id`, `user_id`, `name`, `description`, `interview_language`, `quota`, `min_cgpa`) VALUES (8, 21, 'ABC', NULL, 'English', 3, '2.00');

DROP TABLE IF EXISTS `company_departments`;
CREATE TABLE `company_departments` (
  `company_id` int NOT NULL,
  `department_id` int NOT NULL,
  PRIMARY KEY (`company_id`,`department_id`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `company_departments_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_departments_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (1, 1);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (2, 1);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (7, 1);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (8, 1);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (1, 2);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (7, 2);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (8, 2);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (3, 3);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (2, 4);
INSERT INTO `company_departments` (`company_id`, `department_id`) VALUES (8, 8);

DROP TABLE IF EXISTS `company_sectors`;
CREATE TABLE `company_sectors` (
  `company_id` int NOT NULL,
  `sector_id` int NOT NULL,
  PRIMARY KEY (`company_id`,`sector_id`),
  KEY `sector_id` (`sector_id`),
  CONSTRAINT `company_sectors_ibfk_1` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `company_sectors_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (2, 1);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (1, 2);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (8, 2);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (8, 3);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (3, 4);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (7, 7);
INSERT INTO `company_sectors` (`company_id`, `sector_id`) VALUES (8, 7);

DROP TABLE IF EXISTS `departments`;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `departments` (`id`, `name`) VALUES (2, 'Computer Engineering');
INSERT INTO `departments` (`id`, `name`) VALUES (1, 'CTIS');
INSERT INTO `departments` (`id`, `name`) VALUES (8, 'EEE');
INSERT INTO `departments` (`id`, `name`) VALUES (11, 'Eğitimciler');
INSERT INTO `departments` (`id`, `name`) VALUES (3, 'Industrial Engineering');
INSERT INTO `departments` (`id`, `name`) VALUES (9, 'LaW');
INSERT INTO `departments` (`id`, `name`) VALUES (10, 'LN');
INSERT INTO `departments` (`id`, `name`) VALUES (4, 'Management');
INSERT INTO `departments` (`id`, `name`) VALUES (12, 'Para pul iktisat');

DROP TABLE IF EXISTS `matches`;
CREATE TABLE `matches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `company_id` int NOT NULL,
  `status` enum('suggested','approved') NOT NULL DEFAULT 'suggested',
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_id` (`student_id`,`company_id`),
  KEY `company_id` (`company_id`),
  CONSTRAINT `matches_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `matches_ibfk_2` FOREIGN KEY (`company_id`) REFERENCES `companies` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `matches` (`id`, `student_id`, `company_id`, `status`) VALUES (5, 2, 1, 'approved');
INSERT INTO `matches` (`id`, `student_id`, `company_id`, `status`) VALUES (6, 9, 8, 'approved');
INSERT INTO `matches` (`id`, `student_id`, `company_id`, `status`) VALUES (7, 2, 8, 'approved');
INSERT INTO `matches` (`id`, `student_id`, `company_id`, `status`) VALUES (8, 3, 8, 'approved');

DROP TABLE IF EXISTS `sectors`;
CREATE TABLE `sectors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `sectors` (`id`, `name`) VALUES (1, 'Banking');
INSERT INTO `sectors` (`id`, `name`) VALUES (5, 'Consulting');
INSERT INTO `sectors` (`id`, `name`) VALUES (7, 'Cyber Security');
INSERT INTO `sectors` (`id`, `name`) VALUES (3, 'Defense');
INSERT INTO `sectors` (`id`, `name`) VALUES (8, 'Gaming');
INSERT INTO `sectors` (`id`, `name`) VALUES (4, 'Retail');
INSERT INTO `sectors` (`id`, `name`) VALUES (2, 'Software');
INSERT INTO `sectors` (`id`, `name`) VALUES (15, 'szfgxhcgjvh');
INSERT INTO `sectors` (`id`, `name`) VALUES (6, 'Telecom');

DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `session_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires` int unsigned NOT NULL,
  `data` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin,
  PRIMARY KEY (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP TABLE IF EXISTS `student_sectors`;
CREATE TABLE `student_sectors` (
  `student_id` int NOT NULL,
  `sector_id` int NOT NULL,
  PRIMARY KEY (`student_id`,`sector_id`),
  KEY `sector_id` (`sector_id`),
  CONSTRAINT `student_sectors_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `student_sectors_ibfk_2` FOREIGN KEY (`sector_id`) REFERENCES `sectors` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (2, 1);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (5, 1);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (11, 1);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (2, 2);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (3, 2);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (3, 3);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (9, 3);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (4, 4);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (10, 4);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (4, 5);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (5, 5);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (10, 5);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (11, 5);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (9, 7);
INSERT INTO `student_sectors` (`student_id`, `sector_id`) VALUES (11, 8);

DROP TABLE IF EXISTS `students`;
CREATE TABLE `students` (
  `user_id` int NOT NULL,
  `student_no` varchar(20) NOT NULL,
  `department_id` int NOT NULL,
  `cgpa` decimal(3,2) DEFAULT NULL,
  `interview_language` enum('Turkish','English') DEFAULT NULL,
  `cv_path` varchar(255) DEFAULT NULL,
  `evaluation_score` tinyint unsigned DEFAULT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `student_no` (`student_no`),
  KEY `department_id` (`department_id`),
  CONSTRAINT `students_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `students_ibfk_2` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (2, '22000001', 1, '3.45', 'English', NULL, 94);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (3, '22000002', 2, '3.10', 'English', NULL, 92);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (4, '22000003', 3, '2.80', 'Turkish', NULL, 80);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (5, '22000004', 4, '3.70', 'English', NULL, 99);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (9, '22303642', 1, '3.00', 'English', 'f8376f1f-f575-4077-aaf5-15af8c2e2768.pdf', 89);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (10, '22004899', 4, '3.99', 'English', 'eefc3bce-fc06-4335-9399-c7b641883836.pdf', 100);
INSERT INTO `students` (`user_id`, `student_no`, `department_id`, `cgpa`, `interview_language`, `cv_path`, `evaluation_score`) VALUES (11, '23424243', 12, '1.10', 'Turkish', NULL, 33);

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role` enum('admin','student','company') NOT NULL,
  `name` varchar(60) NOT NULL,
  `surname` varchar(60) NOT NULL DEFAULT '',
  `email` varchar(120) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (1, 'admin', 'Career', 'Center', 'admin@yams.example', '$2b$10$vS/oBXJqGSAh5yDiE3DMI.0lyW1phFBU0M4qGOQgL5tWWvoRIX90O');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (2, 'student', 'Ayşe', 'Yılmaz', 'student1@ug.bilkent.edu.tr', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (3, 'student', 'Mehmet', 'Demir', 'student2@ug.bilkent.edu.tr', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (4, 'student', 'Elif', 'Kaya', 'student3@ug.bilkent.edu.tr', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (5, 'student', 'Can', 'Şahin', 'student4@ug.bilkent.edu.tr', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (6, 'company', 'Selin', '', 'hr@anka.example', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (7, 'company', 'Burak', '', 'hr@marmara.example', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (8, 'company', 'Deniz', '', 'hr@toros.example', '$2b$10$o7Wvm80A8Lid4gelUzmnHOH5O0NXHDPu.R/L8fnf.wvyGkPCg9NMK');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (9, 'student', 'Enes', 'Özkan', 'enes.ozkan@ug.bilkent.edu.tr', '$2b$10$42VAC1fuXTSItjQ2kBLZe./rCzXfF8cNQZA1zErlIUGnuD7SF7AH6');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (10, 'student', 'Ali', 'Veli', 'aliveli@ug.bilkent.edu.tr', '$2b$10$dXbmXBal7NP1D9xJ7E6gGeyZKxcU43rxLYbwvU1e1y4zlsj7xF4nm');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (11, 'student', 'J', 'J', 'jj@ug.bilkent.edu.tr', '$2b$10$cWJyjYVPQlEMvDg15BnALe8iiaNZbjlZ/20bFtT2v3rW4JBEvkWMS');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (20, 'company', 'Mert', '', 'hr@savunma.example', '$2b$10$Pq3odOvzl/MkTlzoNET.TuNp.Uuz5QfJ4yHX5.pu1w9J5UOsqaQ2a');
INSERT INTO `users` (`id`, `role`, `name`, `surname`, `email`, `password_hash`) VALUES (21, 'company', 'Enes', '', 'enes@bilkent.edu.tr', '$2b$10$5S9Vkjw0J.cDndeCDjpNtu9iN0ofjd0uIrxvYqMvN0PHt9JXrWg82');

SET FOREIGN_KEY_CHECKS = 1;
