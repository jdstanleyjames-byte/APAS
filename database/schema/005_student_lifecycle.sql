-- Run once against apas_db after the existing student tables have been created.
-- Keeps every academic-year enrollment instead of replacing a student's past.

ALTER TABLE students
    ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT FALSE AFTER address,
    ADD COLUMN archived_at DATETIME NULL AFTER is_archived,
    ADD COLUMN archive_reason VARCHAR(255) NULL AFTER archived_at;

ALTER TABLE student_enrollments
    ADD COLUMN is_current BOOLEAN NOT NULL DEFAULT TRUE AFTER student_status,
    ADD COLUMN enrollment_date DATE NULL AFTER is_current,
    ADD COLUMN exit_date DATE NULL AFTER enrollment_date,
    ADD COLUMN exit_reason VARCHAR(255) NULL AFTER exit_date,
    ADD COLUMN remarks TEXT NULL AFTER exit_reason,
    ADD UNIQUE KEY uq_student_academic_year (student_id, academic_year_id),
    ADD KEY idx_enrollment_current (student_id, is_current),
    ADD KEY idx_enrollment_status (student_status);

CREATE TABLE student_lifecycle_events (
    lifecycle_event_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    from_enrollment_id INT NULL,
    to_enrollment_id INT NULL,
    event_type ENUM(
        'ADMITTED',
        'PROMOTED',
        'TRANSFERRED',
        'WITHDRAWN',
        'READMITTED',
        'SECTION_CHANGED',
        'ARCHIVED'
    ) NOT NULL,
    effective_date DATE NOT NULL,
    remarks TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lifecycle_student
        FOREIGN KEY (student_id) REFERENCES students(student_id),
    CONSTRAINT fk_lifecycle_from_enrollment
        FOREIGN KEY (from_enrollment_id) REFERENCES student_enrollments(record_id),
    CONSTRAINT fk_lifecycle_to_enrollment
        FOREIGN KEY (to_enrollment_id) REFERENCES student_enrollments(record_id),
    KEY idx_lifecycle_student_date (student_id, effective_date)
);

INSERT INTO student_lifecycle_events (
    student_id,
    to_enrollment_id,
    event_type,
    effective_date,
    remarks
)
SELECT
    student_id,
    record_id,
    'ADMITTED',
    COALESCE(DATE(created_at), CURRENT_DATE),
    'Migration: existing enrollment preserved as admission history'
FROM student_enrollments;
