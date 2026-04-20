-- OCCAS schema for MySQL 8+
-- Run: mysql -u <user> -p < schema/mysql.sql

CREATE DATABASE IF NOT EXISTS occas CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE occas;

CREATE TABLE roles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role_id BIGINT UNSIGNED NOT NULL,
  login_id VARCHAR(50) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone_number VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  account_status ENUM('Active', 'Inactive', 'Locked') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE students (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  student_number VARCHAR(30) NOT NULL UNIQUE,
  registration_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE staff (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  staff_id VARCHAR(30) NOT NULL UNIQUE,
  staff_type ENUM('Nurse', 'Clinical Officer', 'Administrator') NOT NULL,
  availability_status ENUM('Available', 'Unavailable', 'On Leave') DEFAULT 'Available',
  CONSTRAINT fk_staff_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE patients (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  student_id BIGINT UNSIGNED NULL UNIQUE,
  blood_group VARCHAR(10),
  known_allergies TEXT,
  chronic_conditions TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_patients_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_patients_student FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE appointment_slots (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  nurse_availability ENUM('Available', 'Unavailable', 'On Leave') NOT NULL DEFAULT 'Available',
  UNIQUE KEY uq_slot (slot_date, start_time)
);

CREATE TABLE appointments (
  id CHAR(20) PRIMARY KEY,
  patient_id BIGINT UNSIGNED NOT NULL,
  slot_id BIGINT UNSIGNED NOT NULL UNIQUE,
  reason_for_visit TEXT NOT NULL,
  status ENUM('Booked', 'Completed', 'Cancelled', 'No-Show') NOT NULL DEFAULT 'Booked',
  booking_timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  cancellation_timestamp DATETIME NULL,
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_appointments_slot FOREIGN KEY (slot_id) REFERENCES appointment_slots(id)
);

CREATE TABLE consultations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_id CHAR(20) NOT NULL UNIQUE,
  patient_id BIGINT UNSIGNED NOT NULL,
  nurse_staff_id BIGINT UNSIGNED NULL,
  temperature DECIMAL(4,1),
  blood_pressure VARCHAR(20),
  weight DECIMAL(5,1),
  clinical_notes TEXT,
  diagnosis TEXT,
  prescription TEXT,
  follow_up_required BOOLEAN NOT NULL DEFAULT FALSE,
  follow_up_date DATE NULL,
  consultation_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_consult_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id),
  CONSTRAINT fk_consult_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_consult_nurse FOREIGN KEY (nurse_staff_id) REFERENCES staff(id)
);

CREATE TABLE medications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  last_updated DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE announcements (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  status ENUM('Published', 'Draft', 'Unpublished') NOT NULL DEFAULT 'Published',
  published_date DATETIME NULL
);

CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_id CHAR(20) NOT NULL,
  recipient VARCHAR(150) NOT NULL,
  type ENUM('Confirmation', 'Reminder_24h', 'Reminder_1h', 'Follow-Up') NOT NULL,
  channel ENUM('Email', 'SMS') NOT NULL,
  sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  delivery_status ENUM('Sent', 'Delivered', 'Failed') NOT NULL DEFAULT 'Sent',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_notification_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id)
);

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  patient_id BIGINT UNSIGNED NOT NULL,
  user_id BIGINT UNSIGNED NOT NULL,
  action VARCHAR(50) NOT NULL,
  record_accessed VARCHAR(100) NULL,
  access_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_patient FOREIGN KEY (patient_id) REFERENCES patients(id),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO roles (name) VALUES ('Student'), ('Nurse'), ('Clinical Officer'), ('Administrator');
