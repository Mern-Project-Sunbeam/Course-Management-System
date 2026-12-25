# `src/repositories/` — MySQL Data Access Layer

**Only this folder should contain SQL queries** (using `pool.execute(sql, [params])` from `src/config/db.js`).

Why? When you migrate from MySQL to **Prisma** later, you only need to swap these repository files — your routes, controllers, services, and validators stay the same.

Files to implement:
- `course.repository.js`
- `module.repository.js`
- `user.repository.js` *(always select explicit safe columns; never return `passwordHash` except in auth lookup)*
- `schedule.repository.js` *(include `findConflicts(staffId, startAt, endAt, excludeId)`)*
- `teachingLog.repository.js`
- `review.repository.js` *(use a pooled connection with `beginTransaction` / `commit` / `rollback` / `release`)*
- `dashboard.repository.js`
- `refreshToken.repository.js` *(later)*
