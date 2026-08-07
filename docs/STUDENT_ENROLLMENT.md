# Student Enrollment Foundation

Migration `020_student_enrollment.sql` adds tenant-scoped Student enrollment without changing Admission approval. An administrator explicitly enrolls an Approved Admission through `POST /api/students/enroll`; the transaction creates a linked Student, enrollment, guardian records, history, and audit event together.

`GET /api/students/enrolled?academic_year_id=&class_id=&section_id=&date=` is the attendance-ready resolver. It returns only active Students whose enrollment date has started and whose exit date has not passed.

Attendance is intentionally not implemented in this slice. Its future contract is exception-based: all resolver results begin as `Present`; only `Absent`, `Late`, `Medical Leave`, `Approved Leave`, `Official Duty`, and `Half Day` are recorded before submission. Submitted attendance will remain locked, with correction requests preserving the original status, corrected status, reason, requester, approver, and timestamps in dedicated future attendance tables.

The migration seeds the future attendance permissions: `attendance.read`, `attendance.mark`, `attendance.edit`, `attendance.approve_correction`, and `attendance.lock_override`.
