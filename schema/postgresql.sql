-- OCCAS schema for PostgreSQL 14+
-- Run: psql -U <user> -d postgres -f schema/postgresql.sql

DROP DATABASE IF EXISTS occas;
CREATE DATABASE occas;
\connect occas;

CREATE TABLE roles (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  role_id BIGINT NOT NULL REFERENCES roles(id),
  login_id VARCHAR(50) NOT NULL UNIQUE,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  phone_number VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  account_status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (account_status IN ('Active', 'Inactive', 'Locked')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE students (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
  student_number VARCHAR(30) NOT NULL UNIQUE,
  registration_date TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE staff (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
  staff_id VARCHAR(30) NOT NULL UNIQUE,
  staff_type VARCHAR(20) NOT NULL CHECK (staff_type IN ('Nurse', 'Clinical Officer', 'Administrator')),
  availability_status VARCHAR(20) DEFAULT 'Available' CHECK (availability_status IN ('Available', 'Unavailable', 'On Leave'))
);

CREATE TABLE patients (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
  student_id BIGINT UNIQUE REFERENCES students(id),
  blood_group VARCHAR(10),
  known_allergies TEXT,
  chronic_conditions TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE appointment_slots (
  id BIGSERIAL PRIMARY KEY,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  nurse_availability VARCHAR(20) NOT NULL DEFAULT 'Available' CHECK (nurse_availability IN ('Available', 'Unavailable', 'On Leave')),
  UNIQUE (slot_date, start_time)
);

CREATE TABLE appointments (
  id VARCHAR(20) PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  slot_id BIGINT NOT NULL UNIQUE REFERENCES appointment_slots(id),
  reason_for_visit TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Booked' CHECK (status IN ('Booked', 'Completed', 'Cancelled', 'No-Show')),
  booking_timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
  cancellation_timestamp TIMESTAMP NULL
);

CREATE TABLE consultations (
  id BIGSERIAL PRIMARY KEY,
  appointment_id VARCHAR(20) NOT NULL UNIQUE REFERENCES appointments(id),
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  nurse_staff_id BIGINT NULL REFERENCES staff(id),
  temperature NUMERIC(4,1),
  blood_pressure VARCHAR(20),
  weight NUMERIC(5,1),
  clinical_notes TEXT,
  diagnosis TEXT,
  prescription TEXT,
  follow_up_required BOOLEAN NOT NULL DEFAULT FALSE,
  follow_up_date DATE NULL,
  consultation_date TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE medications (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  last_updated TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE announcements (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Published' CHECK (status IN ('Published', 'Draft', 'Unpublished')),
  published_date TIMESTAMP NULL
);

CREATE TABLE notifications (
  id BIGSERIAL PRIMARY KEY,
  appointment_id VARCHAR(20) NOT NULL REFERENCES appointments(id),
  recipient VARCHAR(150) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('Confirmation', 'Reminder_24h', 'Reminder_1h', 'Follow-Up')),
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('Email', 'SMS')),
  sent_at TIMESTAMP NOT NULL DEFAULT NOW(),
  delivery_status VARCHAR(20) NOT NULL DEFAULT 'Sent' CHECK (delivery_status IN ('Sent', 'Delivered', 'Failed')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  user_id BIGINT NOT NULL REFERENCES users(id),
  action VARCHAR(50) NOT NULL,
  record_accessed VARCHAR(100) NULL,
  access_time TIMESTAMP NOT NULL DEFAULT NOW()
);

INSERT INTO roles (name) VALUES ('Student'), ('Nurse'), ('Clinical Officer'), ('Administrator');
