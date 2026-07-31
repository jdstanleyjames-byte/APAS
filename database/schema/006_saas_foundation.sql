-- APAS SaaS Foundation. Run once after 005_student_lifecycle.sql.
-- Existing SJPS data is assigned to the initial tenant; no academic data is deleted.

CREATE TABLE schools (
    school_id INT AUTO_INCREMENT PRIMARY KEY,
    school_code VARCHAR(30) NOT NULL,
    school_name VARCHAR(150) NOT NULL,
    legal_name VARCHAR(200) NULL,
    email VARCHAR(120) NULL,
    phone VARCHAR(30) NULL,
    address TEXT NULL,
    logo_url VARCHAR(255) NULL,
    timezone VARCHAR(64) NOT NULL DEFAULT 'Asia/Kolkata',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_schools_code (school_code)
);

INSERT INTO schools (school_code, school_name, legal_name, timezone)
VALUES ('SJPS-OMALUR', 'St. Joseph Public School', 'St. Joseph Public School', 'Asia/Kolkata');

SET @initial_school_id = LAST_INSERT_ID();

ALTER TABLE academic_years ADD COLUMN school_id INT NULL AFTER academic_year_id;
UPDATE academic_years SET school_id = @initial_school_id;
ALTER TABLE academic_years MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_academic_year_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    ADD UNIQUE KEY uq_school_academic_year (school_id, academic_year);

ALTER TABLE boards ADD COLUMN school_id INT NULL AFTER board_id;
UPDATE boards SET school_id = @initial_school_id;
ALTER TABLE boards DROP INDEX board_name,
    MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_board_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    ADD UNIQUE KEY uq_school_board (school_id, board_name);

ALTER TABLE grades ADD COLUMN school_id INT NULL AFTER grade_id;
UPDATE grades g JOIN boards b ON b.board_id = g.board_id SET g.school_id = b.school_id;
ALTER TABLE grades MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_grade_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    ADD UNIQUE KEY uq_school_board_grade (school_id, board_id, grade_name);

ALTER TABLE sections ADD COLUMN school_id INT NULL AFTER section_id;
UPDATE sections s JOIN grades g ON g.grade_id = s.grade_id SET s.school_id = g.school_id;
ALTER TABLE sections MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_section_school FOREIGN KEY (school_id) REFERENCES schools(school_id);

ALTER TABLE students ADD COLUMN school_id INT NULL AFTER student_id;
UPDATE students SET school_id = @initial_school_id;
ALTER TABLE students MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_student_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    ADD UNIQUE KEY uq_school_admission_number (school_id, admission_number);
ALTER TABLE students DROP INDEX admission_number;

ALTER TABLE student_parents ADD COLUMN school_id INT NULL AFTER parent_id;
UPDATE student_parents sp JOIN students s ON s.student_id = sp.student_id SET sp.school_id = s.school_id;
ALTER TABLE student_parents MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_parent_school FOREIGN KEY (school_id) REFERENCES schools(school_id);

ALTER TABLE student_enrollments ADD COLUMN school_id INT NULL AFTER record_id;
UPDATE student_enrollments se JOIN students s ON s.student_id = se.student_id SET se.school_id = s.school_id;
ALTER TABLE student_enrollments MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_enrollment_school FOREIGN KEY (school_id) REFERENCES schools(school_id);

ALTER TABLE student_lifecycle_events ADD COLUMN school_id INT NULL AFTER lifecycle_event_id;
UPDATE student_lifecycle_events sle JOIN students s ON s.student_id = sle.student_id SET sle.school_id = s.school_id;
ALTER TABLE student_lifecycle_events MODIFY school_id INT NOT NULL,
    ADD CONSTRAINT fk_lifecycle_school FOREIGN KEY (school_id) REFERENCES schools(school_id);

ALTER TABLE settings ADD COLUMN school_id INT NULL FIRST;
UPDATE settings SET school_id = @initial_school_id;
ALTER TABLE settings MODIFY school_id INT NOT NULL,
    DROP PRIMARY KEY,
    ADD PRIMARY KEY (school_id, setting_key),
    ADD CONSTRAINT fk_settings_school FOREIGN KEY (school_id) REFERENCES schools(school_id);

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    UNIQUE KEY uq_school_user_email (school_id, email)
);

CREATE TABLE roles (
    role_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    role_name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    is_system_role BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_role_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    UNIQUE KEY uq_school_role_name (school_id, role_name)
);

CREATE TABLE permissions (
    permission_id INT AUTO_INCREMENT PRIMARY KEY,
    permission_key VARCHAR(120) NOT NULL,
    module_name VARCHAR(80) NOT NULL,
    description VARCHAR(255) NULL,
    UNIQUE KEY uq_permission_key (permission_key)
);

CREATE TABLE role_permissions (
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_role_permission_role FOREIGN KEY (role_id) REFERENCES roles(role_id),
    CONSTRAINT fk_role_permission_permission FOREIGN KEY (permission_id) REFERENCES permissions(permission_id)
);

CREATE TABLE user_roles (
    user_id INT NOT NULL,
    role_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_role_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    CONSTRAINT fk_user_role_role FOREIGN KEY (role_id) REFERENCES roles(role_id)
);

CREATE TABLE audit_logs (
    audit_log_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    actor_user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(100) NULL,
    before_data JSON NULL,
    after_data JSON NULL,
    ip_address VARCHAR(64) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_audit_actor FOREIGN KEY (actor_user_id) REFERENCES users(user_id),
    KEY idx_audit_school_entity (school_id, entity_type, entity_id),
    KEY idx_audit_school_created (school_id, created_at)
);

INSERT INTO permissions (permission_key, module_name, description) VALUES
('school.read', 'schools', 'View school profile'),
('school.manage', 'schools', 'Manage school profile'),
('users.read', 'users', 'View users'),
('users.manage', 'users', 'Manage users and roles'),
('students.read', 'students', 'View student records'),
('students.manage', 'students', 'Create and update student records'),
('admissions.manage', 'admissions', 'Create and manage admissions'),
('reports.read', 'reports', 'View reports');

INSERT INTO roles (school_id, role_name, description, is_system_role) VALUES
(@initial_school_id, 'School Administrator', 'Full school administration access', TRUE),
(@initial_school_id, 'Principal', 'Academic oversight and approvals', TRUE),
(@initial_school_id, 'Office Staff', 'Admissions and student operations', TRUE),
(@initial_school_id, 'Teacher', 'Teaching workspace access', TRUE);
