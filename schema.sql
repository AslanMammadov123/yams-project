SET NAMES utf8mb4;

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE sectors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role ENUM('admin','student','company') NOT NULL,
  name VARCHAR(60) NOT NULL,
  surname VARCHAR(60) NOT NULL DEFAULT '',
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL
);

CREATE TABLE students (
  user_id INT PRIMARY KEY,
  student_no VARCHAR(20) NOT NULL UNIQUE,
  department_id INT NOT NULL,
  cgpa DECIMAL(3,2) NULL,
  interview_language ENUM('Turkish','English') NULL,
  cv_path VARCHAR(255) NULL,
  evaluation_score TINYINT UNSIGNED NULL,   -- 0-100, admin verir
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE student_sectors (
  student_id INT NOT NULL,
  sector_id INT NOT NULL,
  PRIMARY KEY (student_id, sector_id),
  FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE,
  FOREIGN KEY (sector_id) REFERENCES sectors(id)
);

CREATE TABLE companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL UNIQUE,
  name VARCHAR(120) NOT NULL UNIQUE,
  description TEXT NULL,
  interview_language ENUM('Turkish','English') NULL,
  quota INT UNSIGNED NOT NULL DEFAULT 0,
  min_cgpa DECIMAL(3,2) NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE company_departments (
  company_id INT NOT NULL,
  department_id INT NOT NULL,
  PRIMARY KEY (company_id, department_id),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE company_sectors (
  company_id INT NOT NULL,
  sector_id INT NOT NULL,
  PRIMARY KEY (company_id, sector_id),
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (sector_id) REFERENCES sectors(id)
);

CREATE TABLE matches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  company_id INT NOT NULL,
  status ENUM('suggested','approved') NOT NULL DEFAULT 'suggested',
  UNIQUE (student_id, company_id),
  FOREIGN KEY (student_id) REFERENCES students(user_id) ON DELETE CASCADE,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);
