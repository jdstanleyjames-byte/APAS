-- Legacy APAS core tables required before the numbered feature migrations.
-- This is used only for a new installation or disposable test database.

CREATE TABLE students (
    student_id INT AUTO_INCREMENT PRIMARY KEY,
    admission_number VARCHAR(30) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    middle_name VARCHAR(50) NULL,
    last_name VARCHAR(50) NULL,
    date_of_birth DATE NOT NULL,
    gender VARCHAR(20) NOT NULL,
    udise_number VARCHAR(50) NULL,
    emis_number VARCHAR(50) NULL,
    photo_url VARCHAR(255) NULL,
    blood_group VARCHAR(10) NULL,
    father_name VARCHAR(100) NULL,
    mother_name VARCHAR(100) NULL,
    parent_phone VARCHAR(20) NULL,
    parent_email VARCHAR(100) NULL,
    address TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE student_parents (
    parent_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    father_name VARCHAR(100) NULL,
    father_qualification VARCHAR(100) NULL,
    father_occupation VARCHAR(100) NULL,
    father_designation VARCHAR(100) NULL,
    father_company VARCHAR(150) NULL,
    father_mobile VARCHAR(20) NULL,
    father_email VARCHAR(100) NULL,
    mother_name VARCHAR(100) NULL,
    mother_qualification VARCHAR(100) NULL,
    mother_occupation VARCHAR(100) NULL,
    mother_designation VARCHAR(100) NULL,
    mother_company VARCHAR(150) NULL,
    mother_mobile VARCHAR(20) NULL,
    mother_email VARCHAR(100) NULL,
    residential_address TEXT NULL,
    CONSTRAINT fk_parent_student FOREIGN KEY (student_id) REFERENCES students(student_id) ON DELETE CASCADE
);

CREATE TABLE student_enrollments (
    record_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    academic_year_id INT NOT NULL,
    board_id INT NOT NULL,
    grade_id INT NOT NULL,
    section_id INT NOT NULL,
    roll_number VARCHAR(20) NULL,
    student_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
