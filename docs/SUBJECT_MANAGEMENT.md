# Subject Management

Subject Management is available at **Settings → Subject Management** to authenticated users with `subject.read`; creating, editing, archiving, and restoring require `subject.manage`.

Subjects are tenant-scoped. A subject code is unique per school. Applicable classes are active tenant classes at the time of assignment. Removing a class from an active subject archives the assignment rather than deleting it, so historical applicability remains visible.

The API is mounted at `/api/subjects`. All write requests use the existing HTTP-only session cookie and the shared client CSRF interceptor.

Apply the migration with:

`Get-Content -Raw database\schema\012_subject_management.sql | & 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe' -u root -p apas_db`
