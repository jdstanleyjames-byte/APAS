-- APAS School Profile. Run once after 007_secure_access.sql.
-- This extends tenant configuration only; academic-year history remains in academic_years.

ALTER TABLE schools
    ADD COLUMN education_board VARCHAR(100) NULL AFTER legal_name,
    ADD COLUMN website VARCHAR(255) NULL AFTER email,
    ADD COLUMN registration_number VARCHAR(100) NULL AFTER phone,
    ADD COLUMN motto VARCHAR(255) NULL AFTER address,
    ADD COLUMN brand_primary_color CHAR(7) NULL AFTER logo_url,
    ADD COLUMN brand_secondary_color CHAR(7) NULL AFTER brand_primary_color;

-- Preserve the existing data and initialize the board label from the tenant's data where available.
UPDATE schools s
SET s.education_board = (
    SELECT b.board_name FROM boards b
    WHERE b.school_id = s.school_id
    ORDER BY b.board_id ASC
    LIMIT 1
)
WHERE s.education_board IS NULL;
