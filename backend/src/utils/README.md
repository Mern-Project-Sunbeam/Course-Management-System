# `src/utils/` — Shared Helpers

Small reusable utilities used across the backend.

Files to implement:
- `ApiError.js` — Custom error class carrying `statusCode`, `message`, and optional `details`.
- `apiResponse.js` — Helper to send consistent `{ success, message, data, meta }` JSON responses.
- `asyncHandler.js` — Wraps async route handlers so rejected promises pass straight to `error.middleware.js` instead of repeating `try/catch`.
- `tokens.js` — JWT signing/verification, SHA-256 refresh token hashing, and HttpOnly cookie options *(later with Auth)*.
