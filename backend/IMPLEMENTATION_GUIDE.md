# Backend Implementation Guide (MySQL First → Prisma Later)

Your backend uses **Express 5 + MySQL (`mysql2/promise`)** with **CommonJS** (`require` / `module.exports`).

## Request Flow

```text
routes/ -> middleware/ -> controllers/ -> services/ -> repositories/ -> MySQL
```

Keeping all SQL inside `src/repositories/` ensures that when you move to **Prisma** later, you only replace `repositories/` and `src/config/db.js`.

## Recommended Build Order (Without Auth First)

1. **Setup & Health Check**
   - Make sure `src/server.js` loads `.env` (`require('dotenv').config()`), imports `src/config/db.js`, and tests MySQL via `GET /api/health` (`SELECT 1`).
   - Add `express.json()` and `cors` middleware (create `src/app.js` when ready to keep `server.js` clean).
   - Add `backend/.gitignore` (`node_modules/` and `.env`).

2. **Core Utilities & Error Handling**
   - `src/utils/ApiError.js`
   - `src/utils/apiResponse.js`
   - `src/utils/asyncHandler.js`
   - `src/middleware/error.middleware.js`
   - `src/middleware/validate.middleware.js`

3. **Courses (`/api/courses`)** — start here (no foreign keys)
   - `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses`, `PUT /api/courses/:id`, `PATCH /api/courses/:id/status`, `DELETE /api/courses/:id`

4. **Modules (`/api/modules`, `/api/courses/:courseId/modules`)**
   - Requires existing course, `plannedHours > 0`, unique `(courseId, moduleName)`.

5. **Users (`/api/users`)**
   - CRUD + status toggle. Never expose `passwordHash`.

6. **Schedules (`/api/schedules`, `/api/staff/:staffId/schedules`)**
   - Requires active `STAFF` user + existing module. Check overlapping schedules for the same staff member.

7. **Teaching Logs (`/api/teaching-logs`, `/api/staff/:staffId/teaching-logs`)**
   - One log per `scheduleId` (unique). Initial status: `PENDING`.

8. **Reviews (`/api/reviews`, `/api/reviews/pending`, `/api/teaching-logs/:logId/reviews`)**
   - Use a MySQL transaction to insert into `log_reviews` and update `teaching_logs.status`.

9. **Dashboards (`/api/dashboard/admin`, `/api/dashboard/staff`)**
   - KPI counts and chart aggregations.

10. **Authentication & RBAC (Later)**
    - Add `auth.routes/controller/service`, `refreshToken.repository.js`, `tokens.js`, `auth.middleware.js`, `role.middleware.js`, and `database/seed.js`.
    - Plug `authenticate` and `authorize('ADMIN' | 'STAFF')` into the existing route files.
