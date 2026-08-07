ALTER TABLE age_eligibility_rules
  ADD COLUMN enforcement_mode ENUM('ADVISORY','WARNING_OVERRIDE','STRICT') NOT NULL DEFAULT 'ADVISORY' AFTER relaxation_months,
  ADD COLUMN allow_authorized_override BOOLEAN NOT NULL DEFAULT FALSE AFTER enforcement_mode,
  ADD COLUMN override_policy_note TEXT NULL AFTER allow_authorized_override;
