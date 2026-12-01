-- ============================================================================
-- Ideal English School ERP v5 Pro - MySQL Database Schema
-- Institution: Ideal English School, Dholai Bazaar, Cachar, Assam
-- Academic Session: 2026-27
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+05:30';

CREATE DATABASE IF NOT EXISTS ies_school_erp CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ies_school_erp;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  department VARCHAR(80) DEFAULT NULL,
  phone VARCHAR(24) DEFAULT NULL,
  linked_student_id BIGINT UNSIGNED NULL,
  linked_staff_id BIGINT UNSIGNED NULL,
  must_change_password TINYINT(1) NOT NULL DEFAULT 1,
  status ENUM('active','locked','disabled','suspended') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_student (linked_student_id),
  INDEX idx_users_staff (linked_staff_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS students (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  admission_no VARCHAR(32) NOT NULL UNIQUE,
  roll_no VARCHAR(16) DEFAULT NULL,
  name VARCHAR(120) NOT NULL,
  class_name VARCHAR(32) NOT NULL,
  section VARCHAR(16) DEFAULT 'A',
  gender VARCHAR(16) DEFAULT NULL,
  dob DATE DEFAULT NULL,
  blood_group VARCHAR(8) DEFAULT NULL,
  father_name VARCHAR(120) DEFAULT NULL,
  mother_name VARCHAR(120) DEFAULT NULL,
  phone VARCHAR(24) DEFAULT NULL,
  address TEXT DEFAULT NULL,
  photo_path VARCHAR(255) DEFAULT NULL,
  adm_type VARCHAR(32) DEFAULT 'New',
  funding_type ENUM('self','rte') NOT NULL DEFAULT 'self',
  monthly_fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  due_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  status ENUM('Active','TC','Inactive') NOT NULL DEFAULT 'Active',
  session_year VARCHAR(16) NOT NULL DEFAULT '2026-27',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS admissions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  enquiry_no VARCHAR(32) NOT NULL UNIQUE,
  student_name VARCHAR(120) NOT NULL,
  applying_class VARCHAR(32) NOT NULL,
  guardian_name VARCHAR(120) NOT NULL,
  phone VARCHAR(24) NOT NULL,
  enquiry_date DATE NOT NULL,
  stage ENUM('Enquiry','Submitted','Verified','Approved','Rejected') NOT NULL DEFAULT 'Enquiry',
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS attendance (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  att_date DATE NOT NULL,
  class_name VARCHAR(32) NOT NULL,
  status ENUM('P','A','L') NOT NULL DEFAULT 'P',
  marked_by VARCHAR(64) DEFAULT NULL,
  UNIQUE KEY uq_student_date (student_id, att_date),
  CONSTRAINT fk_att_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS staff (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  emp_code VARCHAR(32) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  staff_type ENUM('Teaching','Non-teaching') NOT NULL DEFAULT 'Teaching',
  designation VARCHAR(80) NOT NULL,
  department VARCHAR(80) DEFAULT 'Academics',
  qualification VARCHAR(120) DEFAULT NULL,
  phone VARCHAR(24) DEFAULT NULL,
  dob DATE DEFAULT NULL,
  joining_date DATE DEFAULT NULL,
  basic_salary DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  allowances DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  bank_name VARCHAR(120) DEFAULT NULL,
  bank_account VARCHAR(48) DEFAULT NULL,
  ifsc_code VARCHAR(24) DEFAULT NULL,
  photo_path VARCHAR(255) DEFAULT NULL,
  status ENUM('Active','OnLeave','Resigned') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS staff_attendance (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  staff_id BIGINT UNSIGNED NOT NULL,
  att_date DATE NOT NULL,
  status ENUM('P','A','CL','SL','HD') NOT NULL DEFAULT 'P',
  remarks VARCHAR(255) DEFAULT NULL,
  UNIQUE KEY uq_staff_date (staff_id, att_date),
  CONSTRAINT fk_stfatt_staff FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS leave_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  staff_id BIGINT UNSIGNED NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  leave_type VARCHAR(32) NOT NULL,
  reason TEXT DEFAULT NULL,
  status ENUM('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  approved_by VARCHAR(64) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_leave_staff FOREIGN KEY (staff_id) REFERENCES staff(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  receipt_no VARCHAR(32) NOT NULL UNIQUE,
  student_id BIGINT UNSIGNED NOT NULL,
  payment_date DATE NOT NULL,
  fee_month VARCHAR(32) DEFAULT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_mode VARCHAR(32) NOT NULL DEFAULT 'Cash',
  collected_by VARCHAR(64) DEFAULT NULL,
  remarks VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_pay_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS expenses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  voucher_no VARCHAR(32) DEFAULT NULL,
  expense_date DATE NOT NULL,
  category VARCHAR(64) NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  payment_mode VARCHAR(32) DEFAULT 'Cash',
  recorded_by VARCHAR(64) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS evaluations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  session_year VARCHAR(16) NOT NULL DEFAULT '2026-27',
  eval_code ENUM('E1','E2','E3','E4') NOT NULL,
  subject_name VARCHAR(64) NOT NULL,
  marks_obtained DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  max_marks DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  grade VARCHAR(8) DEFAULT NULL,
  remarks VARCHAR(255) DEFAULT NULL,
  UNIQUE KEY uq_eval_entry (student_id, session_year, eval_code, subject_name),
  CONSTRAINT fk_eval_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS timetable (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  class_name VARCHAR(32) NOT NULL,
  day_of_week ENUM('Mon','Tue','Wed','Thu','Fri','Sat') NOT NULL,
  period_no TINYINT UNSIGNED NOT NULL,
  subject_name VARCHAR(64) NOT NULL,
  teacher_name VARCHAR(120) DEFAULT NULL,
  start_time VARCHAR(16) DEFAULT NULL,
  end_time VARCHAR(16) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS homework (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  class_name VARCHAR(32) NOT NULL,
  subject_name VARCHAR(64) NOT NULL,
  title VARCHAR(180) NOT NULL,
  description TEXT DEFAULT NULL,
  assigned_date DATE NOT NULL,
  due_date DATE NOT NULL,
  assigned_by VARCHAR(64) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS notices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  audience VARCHAR(64) DEFAULT 'All',
  notice_date DATE NOT NULL,
  posted_by VARCHAR(64) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS iep_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  student_id BIGINT UNSIGNED NOT NULL,
  support_area VARCHAR(120) NOT NULL,
  plan_notes TEXT NOT NULL,
  mentor_name VARCHAR(120) DEFAULT NULL,
  review_date DATE DEFAULT NULL,
  CONSTRAINT fk_iep_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  action_type VARCHAR(64) NOT NULL,
  actor_username VARCHAR(64) DEFAULT NULL,
  actor_role VARCHAR(32) DEFAULT NULL,
  summary TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS settings (
  setting_key VARCHAR(64) PRIMARY KEY,
  setting_value LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================================
-- Seed Records (Students & Staff). Linked login accounts in `users` are
-- automatically hashed with PHP password_hash() on initial bootstrap.
-- ============================================================================
INSERT IGNORE INTO students (id, admission_no, roll_no, name, class_name, section, gender, dob, blood_group, father_name, mother_name, phone, address, monthly_fee, due_amount, status, session_year) VALUES
(1, '771940', '20', 'PRERONA PAUL', '1', 'A', 'Male', '2016-04-01', 'O+', 'PRADIP PAUL', 'PRIYA PAUL', '9854011234', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 0.00, 'Active', '2026-27'),
(2, 'IES/2026/0001', '1', 'ANKITA DAS', 'Nursery', 'A', 'Female', '2016-04-02', 'A+', 'ANUP DAS', 'RITA DAS', '9854022345', 'Dholai Bazar, Cachar, Assam - 788114', 350.00, 450.00, 'Active', '2026-27'),
(3, 'IES/2026/0002', '2', 'RAHUL NATH', 'LKG', 'A', 'Male', '2016-04-03', 'B+', 'RAMESH NATH', 'MINA NATH', '9854033456', 'Dholai Bazar, Cachar, Assam - 788114', 350.00, 900.00, 'Active', '2026-27'),
(4, 'IES/2026/0003', '1', 'PRIYA SINHA', 'UKG', 'A', 'Female', '2016-04-04', 'O+', 'PRAKASH SINHA', 'SUMITA SINHA', '9854044567', 'Dholai Bazar, Cachar, Assam - 788114', 350.00, 0.00, 'Active', '2026-27'),
(5, 'IES/2026/0004', '1', 'BIPLAB ROY', '1', 'A', 'Male', '2016-04-05', 'B+', 'BIJOY ROY', 'GITA ROY', '9854055678', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 450.00, 'Active', '2026-27'),
(6, 'IES/2026/0005', '4', 'MITALI DEY', '2', 'A', 'Female', '2016-04-06', 'A+', 'MANASH DEY', 'REKHA DEY', '9854066789', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 900.00, 'Active', '2026-27'),
(7, 'IES/2026/0006', '3', 'ARJUN PAUL', '3', 'A', 'Male', '2016-04-07', 'AB+', 'AMAL PAUL', 'SHANTI PAUL', '9854077890', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 0.00, 'Active', '2026-27'),
(8, 'IES/2026/0007', '5', 'SNEHA CHOUDHURY', '4', 'A', 'Female', '2016-04-08', 'O+', 'SAMIR CHOUDHURY', 'RUNA CHOUDHURY', '9854088901', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 450.00, 'Active', '2026-27'),
(9, 'IES/2026/0008', '2', 'ROHAN BARMAN', '5', 'A', 'Male', '2016-04-09', 'B+', 'RANJIT BARMAN', 'KABITA BARMAN', '9854099012', 'Dholai Bazar, Cachar, Assam - 788114', 450.00, 900.00, 'Active', '2026-27'),
(10, 'IES/2026/0009', '1', 'NANDINI BHATTACHARJEE', '6', 'A', 'Female', '2016-04-10', 'A+', 'NILOY BHATTACHARJEE', 'APARNA BHATTACHARJEE', '9854010123', 'Dholai Bazar, Cachar, Assam - 788114', 550.00, 0.00, 'Active', '2026-27'),
(11, 'IES/2026/0010', '2', 'IMRAN HUSSAIN', '7', 'A', 'Male', '2016-04-11', 'B+', 'ISMAIL HUSSAIN', 'NURJAHAN BEGUM', '9854021234', 'Dholai Bazar, Cachar, Assam - 788114', 550.00, 450.00, 'Active', '2026-27'),
(12, 'IES/2026/0011', '4', 'POOJA RAJBONGSHI', '8', 'A', 'Female', '2016-04-12', 'O+', 'PRADIP RAJBONGSHI', 'UMA RAJBONGSHI', '9854032345', 'Dholai Bazar, Cachar, Assam - 788114', 550.00, 900.00, 'Active', '2026-27'),
(13, 'IES/2026/0012', '1', 'SUBHAM DUTTA', '9', 'A', 'Male', '2016-04-13', 'AB+', 'SANJOY DUTTA', 'CHITRA DUTTA', '9854043456', 'Dholai Bazar, Cachar, Assam - 788114', 700.00, 0.00, 'Active', '2026-27'),
(14, 'IES/2026/0013', '3', 'TANUSHREE PAUL', '10', 'A', 'Female', '2016-04-14', 'A+', 'TAPAN PAUL', 'SHEFALI PAUL', '9854054567', 'Dholai Bazar, Cachar, Assam - 788114', 700.00, 450.00, 'Active', '2026-27'),
(15, 'IES/2026/0014', '7', 'DEEP DAS', '10', 'A', 'Male', '2016-04-15', 'B+', 'DIPAK DAS', 'SHYAMALI DAS', '9854065678', 'Dholai Bazar, Cachar, Assam - 788114', 700.00, 900.00, 'Active', '2026-27');

INSERT IGNORE INTO staff (id, emp_code, name, staff_type, designation, department, phone, dob, joining_date, basic_salary, allowances, status) VALUES
(1, 'IES-EMP-001', 'L. MAKHAN SINGHA', 'Teaching', 'HEADMASTER', 'Academics', '6000366839', '1973-02-01', '2010-04-01', 34000.00, 4200.00, 'Active'),
(2, 'IES-EMP-002', 'RITU DAS', 'Teaching', 'SENIOR TEACHER', 'Academics', '9854012345', '1985-06-14', '2015-05-10', 24000.00, 2400.00, 'Active'),
(3, 'IES-EMP-003', 'MAMONI NATH', 'Teaching', 'TEACHER', 'Academics', '9854023456', '1990-09-21', '2018-08-01', 18000.00, 1800.00, 'Active'),
(4, 'IES-EMP-004', 'KABIR AHMED', 'Teaching', 'TEACHER', 'Academics', '9854034567', '1989-12-05', '2019-02-15', 18000.00, 1800.00, 'Active'),
(5, 'IES-EMP-005', 'DILIP ROY', 'Non-teaching', 'OFFICE CLERK', 'Administration', '9854045678', '1982-04-18', '2014-03-01', 13000.00, 1300.00, 'Active'),
(6, 'IES-EMP-006', 'SUNITA DEVI', 'Non-teaching', 'ACCOUNTANT', 'Finance', '9854056789', '1987-10-30', '2017-07-01', 16000.00, 1600.00, 'Active');
