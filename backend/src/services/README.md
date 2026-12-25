# `src/services/` — Business Logic

All validation rules and cross-table logic live here. Services call `repositories/` and throw `ApiError` when a rule is violated.

Key rules to implement:
- `course.service.js` — Validate `endDate > startDate`, valid status transitions.
- `module.service.js` — Verify parent course exists, `plannedHours > 0`, handle duplicate `(courseId, moduleName)` (`409`).
- `user.service.js` — Hash passwords with `bcrypt`, prevent duplicate emails, never return `passwordHash`.
- `schedule.service.js` — Verify module exists, staff exists with `role = STAFF` and `status = ACTIVE`, `endAt > startAt`, and no overlapping non-cancelled schedule for the same staff member.
- `teachingLog.service.js` — Staff submits only for assigned schedules, max 1 log per schedule, validate `actualEndAt > actualStartAt` and `hoursCompleted > 0`, start as `PENDING`.
- `review.service.js` — Use a MySQL transaction: verify log is `PENDING`, insert `log_reviews` row, update `teaching_logs.status`.
- `dashboard.service.js` — Aggregate counts, teaching hours, module completion, staff workload, and approval stats.
- `auth.service.js` — Login, JWT access token, hashed refresh token storage, rotation, and logout *(later)*.
