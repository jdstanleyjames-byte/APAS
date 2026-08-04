-- Date-specific operational exceptions for published timetable entries.
CREATE TABLE teacher_substitutions (
    substitution_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    substitution_date DATE NOT NULL,
    timetable_version_id INT NOT NULL,
    timetable_entry_id INT NOT NULL,
    academic_year_id INT NOT NULL,
    class_id INT NOT NULL,
    section_id INT NOT NULL,
    period_id INT NOT NULL,
    subject_id INT NOT NULL,
    original_staff_id INT NOT NULL,
    substitute_staff_id INT NOT NULL,
    reason ENUM('TEACHER_ABSENT','MEDICAL_LEAVE','OFFICIAL_DUTY','TRAINING','EMERGENCY','PERSONAL_LEAVE','CUSTOM') NOT NULL,
    notes TEXT NULL,
    eligibility_override_reason VARCHAR(500) NULL,
    status ENUM('DRAFT','PENDING_APPROVAL','APPROVED','REJECTED','CANCELLED','COMPLETED') NOT NULL DEFAULT 'DRAFT',
    requested_by_user_id INT NULL,
    approved_by_user_id INT NULL,
    approved_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active_entry_id INT GENERATED ALWAYS AS (CASE WHEN status IN ('DRAFT','PENDING_APPROVAL','APPROVED') THEN timetable_entry_id ELSE NULL END) STORED,
    UNIQUE KEY uq_active_substitution_entry_date (school_id, substitution_date, active_entry_id),
    KEY ix_substitution_date_period (school_id, substitution_date, period_id, substitute_staff_id, status),
    KEY ix_substitution_scope (school_id, academic_year_id, class_id, section_id, status),
    CONSTRAINT fk_sub_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_sub_version FOREIGN KEY(timetable_version_id) REFERENCES timetable_versions(timetable_version_id),
    CONSTRAINT fk_sub_entry FOREIGN KEY(timetable_entry_id) REFERENCES timetable_entries(timetable_entry_id),
    CONSTRAINT fk_sub_year FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id),
    CONSTRAINT fk_sub_class FOREIGN KEY(class_id) REFERENCES school_classes(class_id),
    CONSTRAINT fk_sub_section FOREIGN KEY(section_id) REFERENCES class_sections(section_id),
    CONSTRAINT fk_sub_period FOREIGN KEY(period_id) REFERENCES timetable_periods(period_id),
    CONSTRAINT fk_sub_subject FOREIGN KEY(subject_id) REFERENCES subjects(subject_id),
    CONSTRAINT fk_sub_original_staff FOREIGN KEY(original_staff_id) REFERENCES staff(staff_id),
    CONSTRAINT fk_substitute_staff FOREIGN KEY(substitute_staff_id) REFERENCES staff(staff_id),
    CONSTRAINT fk_sub_requested_by FOREIGN KEY(requested_by_user_id) REFERENCES users(user_id),
    CONSTRAINT fk_sub_approved_by FOREIGN KEY(approved_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE teacher_substitution_history (
    substitution_history_id INT AUTO_INCREMENT PRIMARY KEY,
    substitution_id INT NOT NULL,
    school_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    actor_user_id INT NULL,
    reason VARCHAR(500) NULL,
    before_data JSON NULL,
    after_data JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_sub_history (school_id, substitution_id, created_at),
    CONSTRAINT fk_sub_history_substitution FOREIGN KEY(substitution_id) REFERENCES teacher_substitutions(substitution_id),
    CONSTRAINT fk_sub_history_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_sub_history_actor FOREIGN KEY(actor_user_id) REFERENCES users(user_id)
);

INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
    ('substitution.read','substitutions','View teacher substitutions'),
    ('substitution.manage','substitutions','Create and manage teacher substitutions'),
    ('substitution.approve','substitutions','Approve, reject, and override teacher substitutions');
INSERT IGNORE INTO role_permissions(role_id,permission_id)
SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN ('substitution.read','substitution.manage','substitution.approve')
WHERE r.role_name='School Administrator';
