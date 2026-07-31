CREATE TABLE grades (
    grade_id INT AUTO_INCREMENT PRIMARY KEY,

    board_id INT NOT NULL,

    grade_name VARCHAR(50) NOT NULL,

    grade_order INT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_grades_board
        FOREIGN KEY (board_id)
        REFERENCES boards(board_id)
);
