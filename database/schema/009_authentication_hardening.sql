-- APAS authentication hardening. Run once after 008_school_profile.sql.
-- No academic or user history is removed.

ALTER TABLE auth_sessions
    ADD COLUMN idle_expires_at DATETIME NULL AFTER expires_at,
    ADD COLUMN revoked_reason VARCHAR(100) NULL AFTER revoked_at,
    ADD KEY idx_session_validity (school_id, token_hash, expires_at, idle_expires_at, revoked_at);

UPDATE auth_sessions
SET idle_expires_at = LEAST(expires_at, DATE_ADD(COALESCE(last_seen_at, created_at), INTERVAL 30 MINUTE))
WHERE idle_expires_at IS NULL;

ALTER TABLE auth_sessions MODIFY COLUMN idle_expires_at DATETIME NOT NULL;

CREATE TABLE auth_login_attempts (
    school_id INT NOT NULL,
    email_hash CHAR(64) NOT NULL,
    network_hash CHAR(64) NOT NULL,
    failure_count INT NOT NULL DEFAULT 0,
    window_started_at DATETIME NOT NULL,
    cooldown_until DATETIME NULL,
    last_attempt_at DATETIME NOT NULL,
    PRIMARY KEY (school_id, email_hash, network_hash),
    CONSTRAINT fk_login_attempt_school FOREIGN KEY (school_id) REFERENCES schools(school_id)
);

CREATE TABLE auth_network_rate_limits (
    school_id INT NOT NULL,
    network_hash CHAR(64) NOT NULL,
    window_started_at DATETIME NOT NULL,
    request_count INT NOT NULL DEFAULT 0,
    blocked_until DATETIME NULL,
    PRIMARY KEY (school_id, network_hash),
    CONSTRAINT fk_network_limit_school FOREIGN KEY (school_id) REFERENCES schools(school_id)
);
