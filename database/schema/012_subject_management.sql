-- Tenant-scoped subject catalogue and historical class applicability.
CREATE TABLE subjects (
 subject_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL,
 subject_name VARCHAR(120) NOT NULL, subject_code VARCHAR(30) NOT NULL,
 subject_type ENUM('CORE','LANGUAGE','ELECTIVE','PRACTICAL','ACTIVITY','CUSTOM') NOT NULL DEFAULT 'CORE',
 description TEXT NULL, display_order INT NOT NULL DEFAULT 0,
 status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_school_subject_code (school_id, subject_code),
 CONSTRAINT fk_subject_school FOREIGN KEY (school_id) REFERENCES schools(school_id)
);

CREATE TABLE subject_class_assignments (
 subject_class_assignment_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, subject_id INT NOT NULL, class_id INT NOT NULL,
 status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE', assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, unassigned_at TIMESTAMP NULL,
 UNIQUE KEY uq_subject_class_assignment (subject_id, class_id),
 KEY idx_subject_class_school (school_id, class_id),
 CONSTRAINT fk_subject_assignment_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_subject_assignment_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
 CONSTRAINT fk_subject_assignment_class FOREIGN KEY (class_id) REFERENCES school_classes(class_id)
);

INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
 ('subject.read','subjects','View subjects'),('subject.manage','subjects','Manage subjects');
INSERT IGNORE INTO role_permissions(role_id,permission_id)
 SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN ('subject.read','subject.manage') WHERE r.role_name='School Administrator';
