-- Class Teacher Assignment: tenant-scoped, historical, and attendance-ready.
ALTER TABLE schools
    ADD COLUMN class_teacher_multi_section_allowed BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN prefer_class_teacher_first_teaching_period BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE class_teacher_assignments (
    class_teacher_assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    academic_year_id INT NOT NULL,
    class_id INT NOT NULL,
    section_id INT NOT NULL,
    primary_staff_id INT NOT NULL,
    co_staff_id INT NULL,
    effective_start_date DATE NOT NULL,
    effective_end_date DATE NULL,
    first_period_override_reason VARCHAR(500) NULL,
    status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    archived_at TIMESTAMP NULL,
    created_by_user_id INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active_section_id INT GENERATED ALWAYS AS (CASE WHEN status='ACTIVE' THEN section_id ELSE NULL END) STORED,
    UNIQUE KEY uq_active_class_teacher_section (school_id, academic_year_id, active_section_id),
    KEY ix_class_teacher_resolve (school_id, section_id, effective_start_date, effective_end_date, status),
    KEY ix_class_teacher_primary (school_id, primary_staff_id, status),
    CONSTRAINT fk_class_teacher_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_class_teacher_year FOREIGN KEY (academic_year_id) REFERENCES academic_years(academic_year_id),
    CONSTRAINT fk_class_teacher_class FOREIGN KEY (class_id) REFERENCES school_classes(class_id),
    CONSTRAINT fk_class_teacher_section FOREIGN KEY (section_id) REFERENCES class_sections(section_id),
    CONSTRAINT fk_class_teacher_primary FOREIGN KEY (primary_staff_id) REFERENCES staff(staff_id),
    CONSTRAINT fk_class_teacher_co FOREIGN KEY (co_staff_id) REFERENCES staff(staff_id),
    CONSTRAINT fk_class_teacher_creator FOREIGN KEY (created_by_user_id) REFERENCES users(user_id)
);

CREATE TABLE class_teacher_assignment_history (
    class_teacher_assignment_history_id INT AUTO_INCREMENT PRIMARY KEY,
    class_teacher_assignment_id INT NOT NULL,
    school_id INT NOT NULL,
    action VARCHAR(50) NOT NULL,
    actor_user_id INT NULL,
    reason VARCHAR(500) NULL,
    before_data JSON NULL,
    after_data JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    KEY ix_class_teacher_history (school_id, class_teacher_assignment_id, created_at),
    CONSTRAINT fk_class_teacher_history_assignment FOREIGN KEY (class_teacher_assignment_id) REFERENCES class_teacher_assignments(class_teacher_assignment_id),
    CONSTRAINT fk_class_teacher_history_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_class_teacher_history_actor FOREIGN KEY (actor_user_id) REFERENCES users(user_id)
);

INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
    ('class_teacher.read','class_teachers','View class teacher assignments'),
    ('class_teacher.manage','class_teachers','Manage class teacher assignments');

INSERT IGNORE INTO role_permissions(role_id,permission_id)
SELECT r.role_id,p.permission_id
FROM roles r JOIN permissions p ON p.permission_key IN ('class_teacher.read','class_teacher.manage')
WHERE r.role_name='School Administrator';
