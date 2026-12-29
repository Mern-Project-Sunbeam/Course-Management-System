# Daily Schedule Management API

Documentation for the Daily Schedule endpoints in the Course Management System backend.

- **Base URL (current):** `http://localhost:8000` *(configured via `PORT` in `.env`; API spec PDF uses `4444`)*
- **Route prefix:** `/schedule`
- **Content-Type:** `application/json`
- **Related files:**
  - Routes: [`src/routes/D_schedule.route.js`](src/routes/D_schedule.route.js)
  - Controller: [`src/controllers/D_Schedule.Controller.js`](src/controllers/D_Schedule.Controller.js)
  - Database schema: [`database/Database.sql`](database/Database.sql)
  - Server entry: [`src/server.js`](src/server.js)

---

## Endpoints Overview

| Method | Endpoint | Purpose | Role (from spec) | Status |
| --- | --- | --- | --- | --- |
| `POST` | `/schedule/add` | Create a daily schedule | Admin | Implemented |
| `GET` | `/schedule/all` | Get all daily schedules | Admin | Implemented |
| `GET` | `/schedule/my` | Get schedules assigned to logged-in staff | Staff | **Not done yet** *(waiting for Auth/JWT)* |
| `GET` | `/schedule/:scheduleId` | Get a single schedule by ID | Admin, Staff *(own only)* | Implemented |
| `PUT` | `/schedule/:scheduleId` | Update a schedule by ID | Admin | Implemented |
| `DELETE` | `/schedule/:scheduleId` | Delete a schedule by ID | Admin | Implemented |

> **Auth note:** JWT authentication middleware is not added yet, so endpoints are currently accessible without a Bearer token.

---

## Setup & Run

1. Make sure MySQL is running and execute [`database/Database.sql`](database/Database.sql) to create the `Manangementsystem` database and seed data.
2. Ensure `.env` exists at the project root (`Course-Management-System/.env`) with:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=Manangementsystem
   PORT=8000
   ```
3. From the `backend/` folder:
   ```bash
   npm install
   npm start
   ```
   *(Runs `nodemon src/server.js`.)*

---

## Endpoint Details

### 1. Create Daily Schedule
**`POST /schedule/add`**

**Request Body**
```json
{
  "courseId": 1,
  "moduleId": 1,
  "staffIds": [2],
  "scheduleDate": "2027-01-11",
  "startTime": "10:00",
  "endTime": "12:00",
  "sessionType": "theory",
  "topic": "React Components",
  "status": "scheduled"
}
```

- **Required:** `courseId`, `moduleId`, `staffIds` (array or single number, or `staffId`), `scheduleDate`, `startTime`, `endTime`
- **Optional:** `sessionType` (defaults to `null`), `topic` (defaults to `null`), `status` (defaults to `"Scheduled"`), `createdBy` / `created_by` (falls back to `req.user.userId` or `1` until Auth is added)

**Success Response — `201 Created`**
```json
{
  "success": true,
  "message": "Schedule Added Successfully",
  "data": {
    "scheduleId": 8,
    "courseId": 1,
    "moduleId": 1,
    "staffId": 2,
    "scheduleDate": "2027-01-11",
    "startTime": "10:00",
    "endTime": "12:00",
    "sessionType": "theory",
    "topic": "React Components",
    "status": "Scheduled",
    "createdBy": 1
  }
}
```

**Error Responses**
- `400 Bad Request` — Missing required fields or invalid `status`
- `500 Internal Server Error` — Database / constraint error (e.g. `endTime <= startTime`, invalid foreign key, invalid `sessionType`)

---

### 2. Get All Daily Schedules
**`GET /schedule/all`**

**Success Response — `200 OK`**
```json
{
  "success": true,
  "data": [
    {
      "schedule_id": 1,
      "course_id": 1,
      "module_id": 1,
      "staff_id": 2,
      "schedule_date": "2027-01-06T00:00:00.000Z",
      "start_time": "10:00:00",
      "end_time": "12:00:00",
      "session_type": "Practical",
      "topic": "Array methods",
      "status": "Completed",
      "created_by": 1,
      "created_at": "..."
    }
  ]
}
```

---

### 3. Get My Schedules *(Not Implemented Yet)*
**`GET /schedule/my`**

- **Status:** Pending.
- Will return only the daily schedules assigned to the logged-in staff member (`req.user.userId`) once JWT authentication is added.
- **Important routing note:** When adding this route in [`src/routes/D_schedule.route.js`](src/routes/D_schedule.route.js), place `router.get('/my', ...)` **before** `router.get('/:scheduleId', ...)` so Express does not treat `"my"` as a `:scheduleId`.

---

### 4. Get Schedule by ID
**`GET /schedule/:scheduleId`**

**Success Response — `200 OK`**
```json
{
  "success": true,
  "data": {
    "schedule_id": 1,
    "course_id": 1,
    "module_id": 1,
    "staff_id": 2,
    "schedule_date": "2027-01-06T00:00:00.000Z",
    "start_time": "10:00:00",
    "end_time": "12:00:00",
    "session_type": "Practical",
    "topic": "Array methods",
    "status": "Completed",
    "created_by": 1,
    "created_at": "..."
  }
}
```

**Error Responses**
- `404 Not Found` — Schedule does not exist

---

### 5. Update Schedule by ID
**`PUT /schedule/:scheduleId`**

Accepts both **camelCase** (`scheduleDate`, `startTime`, `endTime`, `sessionType`) and **snake_case** (`schedule_date`, `start_time`, `end_time`, `session_type`). Any omitted field keeps its existing database value.

**Request Body**
```json
{
  "scheduleDate": "2027-01-11",
  "startTime": "14:00",
  "endTime": "16:00",
  "sessionType": "Practical",
  "topic": "React Hooks",
  "status": "Scheduled"
}
```

**Success Response — `200 OK`**
```json
{
  "success": true,
  "message": "Schedule updated successfully",
  "row": 1
}
```

**Error Responses**
- `400 Bad Request` — Invalid `status`
- `404 Not Found` — Schedule does not exist

---

### 6. Delete Schedule by ID
**`DELETE /schedule/:scheduleId`**

**Success Response — `200 OK`**
```json
{
  "success": true,
  "message": "Schedule deleted successfully"
}
```

**Error Responses**
- `404 Not Found` — Schedule does not exist
- `500 Internal Server Error` — Foreign key failure if dependent `teaching_logs` rows exist

---

## Allowed Values & Current Differences from API Spec

| Field | Current DB Schema (`Database.sql`) | API Spec PDF |
| --- | --- | --- |
| `status` | `Scheduled`, `Completed`, `Cancelled` | `scheduled`, `completed`, `missed`, `cancelled` |
| `session_type` | `Theory`, `Practical`, `Assessment` | `theory`, `lab`, `practical` |
| `staffIds` / `staff_id` | Single `INT` (`staff_id`) | Array of staff IDs (e.g. `[3, 4, 5]`) |
| `end_time > start_time` | Enforced via `chk_schedule_time` | Reject invalid timings |

> **Tip:** Sending `"sessionType": "lab"` currently causes MySQL error `Data truncated for column 'session_type'`. Either send `"Practical"` or alter `schedules.session_type` to include `'Lab'`.

---

## Remaining / TODO Items

- [ ] Implement `GET /schedule/my` (place route above `GET /:scheduleId`)
- [ ] Add JWT auth middleware and replace the `createdBy` fallback (`1`) with `req.user.userId`
- [ ] Enforce Admin/Staff role checks (Staff can only read their own assigned schedules)
- [ ] Support multiple staff assignments per schedule (e.g. a `schedule_staff` junction table)
- [ ] Return joined course, module, and staff details in `GET /schedule/all`
- [ ] Align `status` (`missed`) and `session_type` (`lab`) ENUMs with the API spec
- [ ] Add validation for overlapping sessions, duplicate staff assignments, inactive staff, and invalid dates
- [ ] Block updating or deleting schedules that already have teaching logs
- [ ] Allow updating `courseId`, `moduleId`, and `staffIds` in `PUT /schedule/:scheduleId`
