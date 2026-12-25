# `src/routes/` — Express Routers

Maps URLs and HTTP methods to middleware + controllers. Keep business logic and SQL out of this folder.

Files to implement (CommonJS `require` / `module.exports`):
- `course.routes.js` — `/api/courses` (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`, `DELETE /:id`)
- `module.routes.js` — `/api/modules`, `/api/courses/:courseId/modules`
- `user.routes.js` — `/api/users` (`GET /`, `GET /:id`, `POST /`, `PUT /:id`, `PATCH /:id/status`)
- `schedule.routes.js` — `/api/schedules`, `/api/staff/:staffId/schedules`
- `teachingLog.routes.js` — `/api/teaching-logs`, `/api/staff/:staffId/teaching-logs`
- `review.routes.js` — `/api/reviews`, `/api/reviews/pending`, `/api/teaching-logs/:logId/reviews`
- `dashboard.routes.js` — `/api/dashboard/admin`, `/api/dashboard/staff`
- `auth.routes.js` — `/api/auth` (`login`, `refresh`, `logout`, `me`) *(implement last)*
