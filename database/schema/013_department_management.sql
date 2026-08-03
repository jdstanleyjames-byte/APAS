-- Tenant-scoped departments and historical subject membership.
CREATE TABLE departments (
 department_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL,
 department_name VARCHAR(120) NOT NULL, department_code VARCHAR(30) NOT NULL,
 description TEXT NULL, display_order INT NOT NULL DEFAULT 0,
 status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_school_department_code (school_id, department_code),
 CONSTRAINT fk_department_school FOREIGN KEY (school_id) REFERENCES schools(school_id)
);

CREATE TABLE subject_department_assignments (
 subject_department_assignment_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, subject_id INT NOT NULL, department_id INT NOT NULL,
 status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE', assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, unassigned_at TIMESTAMP NULL,
 active_subject_id INT GENERATED ALWAYS AS (CASE WHEN status='ACTIVE' THEN subject_id ELSE NULL END) STORED,
 UNIQUE KEY uq_active_subject_department (active_subject_id), KEY idx_subject_department_school (school_id, department_id),
 CONSTRAINT fk_subject_department_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_subject_department_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
 CONSTRAINT fk_subject_department_department FOREIGN KEY (department_id) REFERENCES departments(department_id)
);

INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
 ('department.read','departments','View departments'),('department.manage','departments','Manage departments');
INSERT IGNORE INTO role_permissions(role_id,permission_id)
 SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN ('department.read','department.manage') WHERE r.role_name='School Administrator';
