# Department Management

Department Management is at **Settings → Department Management**. Viewing requires `department.read`; all changes require `department.manage`.

Departments are tenant-scoped. Each department code is unique within its school. Active subjects may be assigned to one active department. Assignment changes are archived rather than removed, preserving historical membership. Archiving a department archives its current subject assignments; restoring it does not automatically recreate them.

Head of Department remains intentionally unavailable until Staff Management provides a tenant-scoped staff reference.

Apply the migration with:

`Get-Content -Raw database\schema\013_department_management.sql | & 'C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe' -u root -p apas_db`
