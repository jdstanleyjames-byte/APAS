# Student Identifiers and Age Eligibility

Migration `021_student_identifiers_age_eligibility.sql` adds tenant-scoped configuration for future Admission Numbers and Roll Numbers, plus historical age-eligibility rules.

Admission Numbers are generated atomically when enrollment succeeds. The preview shown in APAS is provisional and does not reserve a number. Existing students are never renumbered. Roll Numbers may be entered manually or generated automatically; uniqueness is enforced within the configured Academic Year, Class, and Section scope.

Age Eligibility Rules are maintained in Settings. Rules are school-owned and may be board, academic-year, and class specific. Archived rules and enrollment evaluations remain historical. Admissions and Enrollment recalculate the result from the date of birth and selected year/class; an eligibility override must include a reason and requires `age_eligibility.override`.

Apply the migration in order with the other schema files, or on an existing database run migration 021 after migration 020.
