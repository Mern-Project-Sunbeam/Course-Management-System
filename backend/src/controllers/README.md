# `src/controllers/` — HTTP Handlers

Thin layer: read `req.body` / `req.params` / `req.query` (and `req.user` once Auth is added), call the matching service, and return a consistent JSON response with the right HTTP status code.

No SQL queries or complex business rules here.

Files to implement:
- `course.controller.js`
- `module.controller.js`
- `user.controller.js`
- `schedule.controller.js`
- `teachingLog.controller.js`
- `review.controller.js`
- `dashboard.controller.js`
- `auth.controller.js` *(later)*
