CREATE TABLE sections (
    section_id INT AUTO_INCREMENT PRIMARY KEY,

    grade_id INT NOT NULL,

    section_name VARCHAR(10) NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_sections_grade
        FOREIGN KEY (grade_id)
        REFERENCES grades(grade_id)
);
