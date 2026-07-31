CREATE TABLE auth_sessions (
    session_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    school_id INT NOT NULL,
    user_id INT NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_seen_at DATETIME NULL,
    CONSTRAINT fk_session_school FOREIGN KEY (school_id) REFERENCES schools(school_id),
    CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES users(user_id),
    UNIQUE KEY uq_session_token_hash (token_hash),
    KEY idx_session_active (school_id, user_id, expires_at)
);

INSERT IGNORE INTO permissions (permission_key, module_name, description) VALUES
('settings.manage', 'settings', 'Manage school and academic settings'),
('audit.read', 'audit', 'View audit history'),
('roles.manage', 'roles', 'Manage roles and permissions');
