# School Profile module

The School Profile module is available from **Settings > School Profile** to users with `school.read` and `school.manage` permissions. It stores tenant-level identity, branding, contact details, board, timezone, and registration details in `schools`.

The current academic year is shown for context only. It remains managed by the Academic Years module so historical enrollments and reporting stay attached to the correct academic-year record.

Every successful profile update writes `school.profile.updated` to `audit_logs`, including the previous and new profile data and the acting user. The API rejects invalid email addresses, non-HTTPS/HTTP logo and website URLs, invalid six-digit brand colors, and missing school name or timezone.

Endpoints:

- `GET /api/v1/school/profile` requires `school.read`.
- `PUT /api/v1/school/profile` requires `school.manage`.

Apply `database/schema/008_school_profile.sql` once after the secure-access migration before using the module in a new environment.
