CREATE TABLE school_classes (
 class_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, board_id INT NULL,
 class_name VARCHAR(100) NOT NULL, class_code VARCHAR(30) NOT NULL, display_order INT NOT NULL DEFAULT 0,
 description TEXT NULL, status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_school_class_code (school_id,class_code), CONSTRAINT fk_school_class_school FOREIGN KEY(school_id) REFERENCES schools(school_id), CONSTRAINT fk_school_class_board FOREIGN KEY(board_id) REFERENCES boards(board_id)
);
CREATE TABLE class_sections (
 section_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, class_id INT NOT NULL, academic_year_id INT NOT NULL,
 section_name VARCHAR(100) NOT NULL, section_code VARCHAR(30) NOT NULL, capacity INT NULL, class_teacher_placeholder VARCHAR(120) NULL,
 status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_class_year_section_code (class_id,academic_year_id,section_code), CONSTRAINT fk_class_section_school FOREIGN KEY(school_id) REFERENCES schools(school_id), CONSTRAINT fk_class_section_class FOREIGN KEY(class_id) REFERENCES school_classes(class_id), CONSTRAINT fk_class_section_year FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id)
);
INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES ('class.read','classes','View classes'),('class.manage','classes','Manage classes'),('section.read','sections','View sections'),('section.manage','sections','Manage sections');
INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN ('class.read','class.manage','section.read','section.manage') WHERE r.role_name='School Administrator';
