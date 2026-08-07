CREATE TABLE school_admission_number_configs (
 school_id INT PRIMARY KEY, prefix VARCHAR(30) NOT NULL DEFAULT 'ADM', include_academic_year BOOLEAN NOT NULL DEFAULT TRUE,
 `separator` VARCHAR(10) NOT NULL DEFAULT '-', padding_length TINYINT NOT NULL DEFAULT 6, next_sequence BIGINT NOT NULL DEFAULT 1,
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_admission_number_config_school FOREIGN KEY(school_id) REFERENCES schools(school_id)
);
CREATE TABLE school_roll_number_configs (
 school_id INT PRIMARY KEY, mode ENUM('MANUAL','AUTOMATIC') NOT NULL DEFAULT 'MANUAL', prefix VARCHAR(30) NOT NULL DEFAULT '',
 starting_sequence BIGINT NOT NULL DEFAULT 1, padding_length TINYINT NOT NULL DEFAULT 3, reset_scope ENUM('ACADEMIC_YEAR','CLASS','SECTION') NOT NULL DEFAULT 'SECTION',
 created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 CONSTRAINT fk_roll_number_config_school FOREIGN KEY(school_id) REFERENCES schools(school_id)
);
CREATE TABLE student_roll_number_sequences (
 school_id INT NOT NULL, scope_key VARCHAR(160) NOT NULL, next_sequence BIGINT NOT NULL DEFAULT 1,
 PRIMARY KEY(school_id,scope_key), CONSTRAINT fk_roll_sequence_school FOREIGN KEY(school_id) REFERENCES schools(school_id)
);
CREATE TABLE age_eligibility_rules (
 rule_id INT AUTO_INCREMENT PRIMARY KEY, school_id INT NOT NULL, board_id INT NULL, board_name VARCHAR(80) NOT NULL DEFAULT 'CUSTOM', academic_year_id INT NULL,
 class_id INT NOT NULL, minimum_age_months SMALLINT NOT NULL, maximum_age_months SMALLINT NULL,
 cutoff_type ENUM('FIXED_MONTH_DAY','ACADEMIC_YEAR_START','CUSTOM_DATE') NOT NULL DEFAULT 'FIXED_MONTH_DAY', cutoff_month TINYINT NULL, cutoff_day TINYINT NULL, cutoff_date DATE NULL,
 relaxation_months SMALLINT NOT NULL DEFAULT 0, status ENUM('ACTIVE','ARCHIVED') NOT NULL DEFAULT 'ACTIVE', source_notes TEXT NULL,
 created_by_user_id INT NULL, updated_by_user_id INT NULL, archived_at TIMESTAMP NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 KEY ix_age_eligibility_lookup(school_id,board_id,academic_year_id,class_id,status),
 CONSTRAINT fk_age_rule_school FOREIGN KEY(school_id) REFERENCES schools(school_id), CONSTRAINT fk_age_rule_board FOREIGN KEY(board_id) REFERENCES boards(board_id), CONSTRAINT fk_age_rule_year FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id), CONSTRAINT fk_age_rule_class FOREIGN KEY(class_id) REFERENCES school_classes(class_id), CONSTRAINT fk_age_rule_creator FOREIGN KEY(created_by_user_id) REFERENCES users(user_id), CONSTRAINT fk_age_rule_updater FOREIGN KEY(updated_by_user_id) REFERENCES users(user_id)
);
ALTER TABLE student_enrollments ADD COLUMN eligibility_evaluation JSON NULL AFTER enrollment_status, ADD COLUMN eligibility_override_reason TEXT NULL AFTER eligibility_evaluation;
INSERT IGNORE INTO school_admission_number_configs(school_id) SELECT school_id FROM schools;
INSERT IGNORE INTO school_roll_number_configs(school_id) SELECT school_id FROM schools;
INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
 ('student_identifier.manage','students','Configure and correct student identifiers'),('age_eligibility.read','age_eligibility','View age eligibility rules'),('age_eligibility.manage','age_eligibility','Manage age eligibility rules'),('age_eligibility.override','age_eligibility','Override age eligibility warnings');
INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN('student_identifier.manage','age_eligibility.read','age_eligibility.manage','age_eligibility.override') WHERE r.role_name='School Administrator';
