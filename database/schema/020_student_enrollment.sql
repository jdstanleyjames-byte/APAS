-- Student Enrollment keeps Approved Admission, Student identity, and dated enrollment
-- history separate. It is deliberately attendance-ready without creating attendance rows.
ALTER TABLE students
    ADD COLUMN admission_application_id INT NULL AFTER school_id,
    ADD COLUMN preferred_name VARCHAR(80) NULL AFTER first_name,
    ADD CONSTRAINT fk_student_admission_application FOREIGN KEY (admission_application_id) REFERENCES admission_applications(application_id),
    ADD UNIQUE KEY uq_student_admission_application (school_id, admission_application_id);

ALTER TABLE student_enrollments
    MODIFY COLUMN board_id INT NULL,
    MODIFY COLUMN grade_id INT NULL,
    MODIFY COLUMN section_id INT NULL,
    ADD COLUMN class_id INT NULL AFTER academic_year_id,
    ADD COLUMN class_section_id INT NULL AFTER class_id,
    ADD COLUMN enrolled_by_user_id INT NULL AFTER enrollment_date,
    ADD COLUMN enrollment_status ENUM('ACTIVE','WITHDRAWN','TRANSFERRED','ARCHIVED') NOT NULL DEFAULT 'ACTIVE' AFTER student_status,
    ADD CONSTRAINT fk_enrollment_school_class FOREIGN KEY (class_id) REFERENCES school_classes(class_id),
    ADD CONSTRAINT fk_enrollment_class_section FOREIGN KEY (class_section_id) REFERENCES class_sections(section_id),
    ADD CONSTRAINT fk_enrollment_enrolled_by FOREIGN KEY (enrolled_by_user_id) REFERENCES users(user_id),
    ADD UNIQUE KEY uq_enrollment_roll_number (school_id, academic_year_id, class_id, class_section_id, roll_number),
    ADD KEY ix_attendance_active_students (school_id, academic_year_id, class_id, class_section_id, enrollment_status, enrollment_date, exit_date);

CREATE TABLE student_enrollment_history (
    enrollment_history_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    student_id INT NOT NULL,
    enrollment_id INT NOT NULL,
    action ENUM('ENROLLED','CLASS_SECTION_ASSIGNED','STATUS_CHANGED','CORRECTED') NOT NULL,
    before_data JSON NULL,
    after_data JSON NULL,
    reason TEXT NULL,
    actor_user_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_student_enrollment_history (school_id, student_id, enrollment_id, created_at),
    CONSTRAINT fk_student_enrollment_history_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_student_enrollment_history_student FOREIGN KEY (student_id) REFERENCES students(student_id),
    CONSTRAINT fk_student_enrollment_history_enrollment FOREIGN KEY (enrollment_id) REFERENCES student_enrollments(record_id),
    CONSTRAINT fk_student_enrollment_history_actor FOREIGN KEY (actor_user_id) REFERENCES users(user_id)
);

CREATE TABLE student_guardians (
    guardian_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    student_id INT NOT NULL,
    guardian_type ENUM('FATHER','MOTHER','GUARDIAN','OTHER') NOT NULL,
    full_name VARCHAR(160) NOT NULL,
    occupation VARCHAR(160) NULL,
    email VARCHAR(160) NULL,
    mobile VARCHAR(30) NULL,
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_student_guardians (school_id, student_id),
    CONSTRAINT fk_student_guardian_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_student_guardian_student FOREIGN KEY (student_id) REFERENCES students(student_id)
);

-- Future Attendance will keep submitted snapshots and correction requests in dedicated
-- tables. The permissions are seeded now; no attendance UI or records are created here.
INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
('student.read','students','View enrolled students'),
('student.manage','students','Enroll and manage students'),
('attendance.read','attendance','View attendance'),
('attendance.mark','attendance','Mark attendance exceptions'),
('attendance.edit','attendance','Edit attendance before submission'),
('attendance.approve_correction','attendance','Approve attendance corrections'),
('attendance.lock_override','attendance','Override attendance lock');

INSERT IGNORE INTO role_permissions(role_id,permission_id)
SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN
('student.read','student.manage','attendance.read','attendance.mark','attendance.edit','attendance.approve_correction','attendance.lock_override')
WHERE r.role_name='School Administrator';
