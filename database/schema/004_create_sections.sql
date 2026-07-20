CREATE TABLE sections (
    section_id INT AUTO_INCREMENT PRIMARY KEY,

    class_id INT NOT NULL,

    section_name VARCHAR(10) NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_sections_class
        FOREIGN KEY (class_id)
        REFERENCES classes(class_id)
);