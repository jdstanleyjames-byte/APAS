-- Tenant-scoped academic-year lifecycle management. Run once after 009.
-- Existing years are retained and mapped to their current lifecycle state.

ALTER TABLE academic_years
    ADD COLUMN status ENUM('DRAFT','ACTIVE','CLOSED','ARCHIVED') NULL AFTER is_active,
    ADD COLUMN description TEXT NULL AFTER end_date;

UPDATE academic_years
SET status = CASE WHEN is_active = TRUE THEN 'ACTIVE' ELSE 'DRAFT' END
WHERE status IS NULL;

ALTER TABLE academic_years
    MODIFY COLUMN status ENUM('DRAFT','ACTIVE','CLOSED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
    ADD COLUMN active_school_id INT GENERATED ALWAYS AS (CASE WHEN status = 'ACTIVE' THEN school_id ELSE NULL END) STORED,
    ADD UNIQUE KEY uq_one_active_academic_year (active_school_id);

INSERT IGNORE INTO permissions (permission_key, module_name, description) VALUES
('academic_year.read', 'academic_years', 'View academic years'),
('academic_year.manage', 'academic_years', 'Manage academic-year lifecycle');

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.role_id, p.permission_id
FROM roles r JOIN permissions p ON p.permission_key IN ('academic_year.read','academic_year.manage')
WHERE r.role_name = 'School Administrator';
