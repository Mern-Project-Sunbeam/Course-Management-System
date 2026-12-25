# `database/` — SQL Schema & Seed Scripts

What to implement here:
- `schema.sql` — `CREATE TABLE` statements for all 7 tables (`users`, `courses`, `modules`, `schedules`, `teaching_logs`, `log_reviews`, `refresh_tokens`) with foreign keys, unique constraints, and indexes.
- `seed.js` — Script to insert an initial `ADMIN` user with a `bcrypt`-hashed password (needed once you implement Auth).
