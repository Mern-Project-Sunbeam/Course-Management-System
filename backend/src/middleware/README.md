# `src/middleware/` — Express Middleware

Gatekeepers that run before controllers (plus centralized error handling at the end).

Files to implement:
- `error.middleware.js` — `notFoundHandler` (404) + centralized `errorHandler` (maps `ApiError`, validation errors, and MySQL codes like `ER_DUP_ENTRY` → `409`, `ER_NO_REFERENCED_ROW_2` → `400`).
- `validate.middleware.js` — Runs Zod/input schemas on `req.body`, `req.params`, or `req.query`.
- `auth.middleware.js` — Verifies Bearer JWT access token and attaches `req.user` *(implement with Auth)*.
- `role.middleware.js` — `authorize('ADMIN' | 'STAFF')` returning `403` if unauthorized *(implement with Auth)*.
