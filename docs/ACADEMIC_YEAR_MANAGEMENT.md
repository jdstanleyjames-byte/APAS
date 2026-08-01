# Academic Year Management

Use **Settings → Academic Years** to create and manage a school's academic-year history.

- New years are always created as **Draft**.
- Draft years can be edited only when their dates do not overlap another year in the same school.
- **Activate** explicitly makes a Draft year Active and closes the prior Active year in the same transaction.
- **Close** applies only to the Active year. **Archive** applies only to Draft or Closed years.
- Academic years are never deleted. Closed and Archived years cannot be edited.

The module requires `academic_year.read` to view and `academic_year.manage` to make changes. Every creation, edit, activation, closure, and archival is written to the audit log with before/after values and the acting user.

Apply `database/schema/010_academic_year_management.sql` after migration 009. For a new database, apply the schema files in numeric order beginning with `000_legacy_core_schema.sql`.
