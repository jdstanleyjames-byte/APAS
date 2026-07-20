CREATE TABLE classes (
    class_id INT AUTO_INCREMENT PRIMARY KEY,

    board_id INT NOT NULL,

    class_name VARCHAR(50) NOT NULL,

    class_order INT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_classes_board
        FOREIGN KEY (board_id)
        REFERENCES boards(board_id)
);