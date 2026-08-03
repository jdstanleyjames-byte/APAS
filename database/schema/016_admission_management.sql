-- Admissions are applications only. Approval deliberately never creates a student record.
CREATE TABLE admission_applications (
 application_id INT AUTO_INCREMENT PRIMARY KEY,
 school_id INT NOT NULL,
 application_number VARCHAR(40) NOT NULL,
 status ENUM('DRAFT','SUBMITTED','UNDER_REVIEW','APPROVED','REJECTED','WAITLISTED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
 first_name VARCHAR(80) NOT NULL, last_name VARCHAR(80) NOT NULL, gender VARCHAR(30) NOT NULL, date_of_birth DATE NOT NULL,
 nationality VARCHAR(80) NULL, religion VARCHAR(80) NULL, category VARCHAR(80) NULL, photo_metadata JSON NULL,
 father_name VARCHAR(160) NULL, mother_name VARCHAR(160) NULL, guardian_name VARCHAR(160) NULL, guardian_occupation VARCHAR(160) NULL, parent_email VARCHAR(160) NULL, parent_mobile VARCHAR(30) NOT NULL, emergency_contact VARCHAR(160) NULL,
 academic_year_id INT NOT NULL, applying_class_id INT NOT NULL, preferred_section_id INT NULL, previous_school VARCHAR(200) NULL, board VARCHAR(120) NULL, last_result VARCHAR(200) NULL,
 blood_group VARCHAR(10) NULL, allergies TEXT NULL, medical_notes TEXT NULL, special_needs TEXT NULL,
 submitted_at TIMESTAMP NULL, decided_at TIMESTAMP NULL, archived_at TIMESTAMP NULL, created_by_user_id INT NULL, updated_by_user_id INT NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 UNIQUE KEY uq_admission_application_number (school_id,application_number),
 KEY ix_admission_search (school_id,status,academic_year_id,applying_class_id),
 KEY ix_admission_person (school_id,last_name,first_name,date_of_birth,parent_mobile),
 CONSTRAINT fk_admission_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_admission_year FOREIGN KEY(academic_year_id) REFERENCES academic_years(academic_year_id),
 CONSTRAINT fk_admission_class FOREIGN KEY(applying_class_id) REFERENCES school_classes(class_id),
 CONSTRAINT fk_admission_section FOREIGN KEY(preferred_section_id) REFERENCES class_sections(section_id),
 CONSTRAINT fk_admission_creator FOREIGN KEY(created_by_user_id) REFERENCES users(user_id),
 CONSTRAINT fk_admission_updater FOREIGN KEY(updated_by_user_id) REFERENCES users(user_id)
);
CREATE TABLE admission_application_history (
 history_id INT AUTO_INCREMENT PRIMARY KEY, application_id INT NOT NULL, school_id INT NOT NULL,
 from_status VARCHAR(30) NULL, to_status VARCHAR(30) NOT NULL, note TEXT NULL, actor_user_id INT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY ix_admission_history (school_id,application_id,created_at),
 CONSTRAINT fk_admission_history_application FOREIGN KEY(application_id) REFERENCES admission_applications(application_id),
 CONSTRAINT fk_admission_history_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_admission_history_actor FOREIGN KEY(actor_user_id) REFERENCES users(user_id)
);
CREATE TABLE admission_application_documents (
 document_id INT AUTO_INCREMENT PRIMARY KEY, application_id INT NOT NULL, school_id INT NOT NULL,
 document_type ENUM('BIRTH_CERTIFICATE','TRANSFER_CERTIFICATE','COMMUNITY_CERTIFICATE','PREVIOUS_MARKSHEET','PASSPORT_PHOTO','OTHER') NOT NULL,
 file_name VARCHAR(255) NOT NULL, content_type VARCHAR(120) NULL, file_size_bytes BIGINT NULL, storage_key VARCHAR(500) NULL, metadata JSON NULL,
 created_by_user_id INT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY ix_admission_documents (school_id,application_id),
 CONSTRAINT fk_admission_document_application FOREIGN KEY(application_id) REFERENCES admission_applications(application_id),
 CONSTRAINT fk_admission_document_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_admission_document_actor FOREIGN KEY(created_by_user_id) REFERENCES users(user_id)
);
CREATE TABLE admission_application_notes (
 note_id INT AUTO_INCREMENT PRIMARY KEY, application_id INT NOT NULL, school_id INT NOT NULL, note TEXT NOT NULL, actor_user_id INT NULL, created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 KEY ix_admission_notes (school_id,application_id,created_at),
 CONSTRAINT fk_admission_note_application FOREIGN KEY(application_id) REFERENCES admission_applications(application_id),
 CONSTRAINT fk_admission_note_school FOREIGN KEY(school_id) REFERENCES schools(school_id),
 CONSTRAINT fk_admission_note_actor FOREIGN KEY(actor_user_id) REFERENCES users(user_id)
);
INSERT IGNORE INTO permissions(permission_key,module_name,description) VALUES
 ('admission.read','admissions','View admission applications'),('admission.manage','admissions','Create and manage admission applications'),('admission.approve','admissions','Approve, reject, and waitlist admission applications');
INSERT IGNORE INTO role_permissions(role_id,permission_id)
 SELECT r.role_id,p.permission_id FROM roles r JOIN permissions p ON p.permission_key IN ('admission.read','admission.manage','admission.approve') WHERE r.role_name='School Administrator';
