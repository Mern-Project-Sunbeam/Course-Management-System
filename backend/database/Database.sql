CREATE DATABASE Manangementsystem;
USE Manangementsystem;


CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(15),
    designation VARCHAR(100),
    role ENUM('Admin', 'Staff') NOT NULL,
    status ENUM('Active', 'Inactive') DEFAULT 'Active'
);

CREATE TABLE courses (
    course_id INT PRIMARY KEY AUTO_INCREMENT,
    course_name VARCHAR(150) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    total_planned_hours DECIMAL(8,2),
    status ENUM('Planned', 'Ongoing', 'Completed') DEFAULT 'Planned'
);

CREATE TABLE modules (
    module_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    module_name VARCHAR(150) NOT NULL,
    description TEXT,
    planned_hours DECIMAL(8,2),
    status ENUM('Planned', 'Ongoing', 'Completed') DEFAULT 'Planned',
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
);

CREATE TABLE schedules (
    schedule_id INT PRIMARY KEY AUTO_INCREMENT,
    course_id INT NOT NULL,
    module_id INT NOT NULL,
    staff_id INT NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session_type ENUM('Theory', 'Practical', 'Assessment'),
    topic VARCHAR(255),
    status ENUM('Scheduled', 'Completed', 'Cancelled')
        DEFAULT 'Scheduled',
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (course_id) REFERENCES courses(course_id),
    FOREIGN KEY (module_id) REFERENCES modules(module_id),
    FOREIGN KEY (staff_id) REFERENCES users(user_id),
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);

CREATE TABLE teaching_logs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    schedule_id INT NOT NULL,
    staff_id INT NOT NULL,
    topics_covered TEXT,
    actual_start_time TIME,
    actual_end_time TIME,
    hours_completed DECIMAL(5,2),
    remarks TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    reviewed_by INT,
    rejection_reason TEXT,
    reviewed_at TIMESTAMP NULL DEFAULT NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (schedule_id) REFERENCES schedules(schedule_id),
    FOREIGN KEY (staff_id) REFERENCES users(user_id),
    FOREIGN KEY (reviewed_by) REFERENCES users(user_id)
);
-- Preventing invalid timing 
ALTER TABLE schedules
ADD CONSTRAINT chk_schedule_time
CHECK (end_time > start_time);

-- Making sure that one schedule should have only one teaching log
ALTER TABLE teaching_logs
ADD CONSTRAINT unique_schedule_log
UNIQUE (schedule_id);
USE Manangementsystem;

-- 1. Insert 5 users
INSERT INTO users
(name, email, password, phone, designation, role)
VALUES
('Amit Patil', 'amit1@example.com', 'demo123', '9876543210', 'Coordinator', 'Admin'),
('Neha Sharma', 'neha1@example.com', 'demo123', '9876543211', 'Trainer', 'Staff'),
('Rahul Jadhav', 'rahul1@example.com', 'demo123', '9876543212', 'Trainer', 'Staff'),
('Priya More', 'priya1@example.com', 'demo123', '9876543213', 'Trainer', 'Staff'),
('Sneha Pawar', 'sneha1@example.com', 'demo123', '9876543214', 'Trainer', 'Staff');

-- 2. Insert 5 courses
INSERT INTO courses
(course_name, description, start_date, end_date, total_planned_hours, status)
VALUES
('MERN Stack', 'Full-stack web development', '2027-01-04', '2027-04-30', 120, 'Ongoing'),
('Java', 'Core Java programming', '2027-01-04', '2027-03-31', 80, 'Ongoing'),
('Python', 'Python programming basics', '2027-02-01', '2027-04-30', 60, 'Planned'),
('MySQL', 'Database management', '2027-01-04', '2027-02-28', 40, 'Ongoing'),
('C++', 'Object-oriented programming', '2027-03-01', '2027-05-31', 70, 'Planned');
select * from courses;
describe courses;
-- 3. Insert 5 modules, one for each course
INSERT INTO modules
(course_id, module_name, description, planned_hours, status)
SELECT course_id, 'JavaScript', 'Arrays and DOM', 30, 'Ongoing'
FROM courses WHERE course_name = 'MERN Stack'
UNION ALL
SELECT course_id, 'OOP', 'Classes and inheritance', 25, 'Ongoing'
FROM courses WHERE course_name = 'Java'
UNION ALL
SELECT course_id, 'Python Basics', 'Variables and loops', 20, 'Planned'
FROM courses WHERE course_name = 'Python'
UNION ALL
SELECT course_id, 'SQL Queries', 'SELECT and JOIN', 15, 'Ongoing'
FROM courses WHERE course_name = 'MySQL'
UNION ALL
SELECT course_id, 'C++ Classes', 'Objects and constructors', 20, 'Planned'
FROM courses WHERE course_name = 'C++';
select * from modules;
-- 4. Insert 5 schedules
INSERT INTO schedules
(course_id, module_id, staff_id, schedule_date, start_time,
 end_time, session_type, topic, status, created_by)
SELECT c.course_id, m.module_id, u.user_id, '2027-01-06',
       '10:00:00', '12:00:00', 'Practical', 'Array methods',
       'Completed', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'neha1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'MERN Stack' AND m.module_name = 'JavaScript'
UNION ALL
SELECT c.course_id, m.module_id, u.user_id, '2027-01-07',
       '11:00:00', '13:00:00', 'Theory', 'Inheritance',
       'Completed', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'rahul1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'Java' AND m.module_name = 'OOP'
UNION ALL
SELECT c.course_id, m.module_id, u.user_id, '2027-02-02',
       '09:00:00', '11:00:00', 'Practical', 'Loops',
       'Scheduled', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'priya1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'Python' AND m.module_name = 'Python Basics'
UNION ALL
SELECT c.course_id, m.module_id, u.user_id, '2027-01-08',
       '14:00:00', '16:00:00', 'Practical', 'SQL joins',
       'Completed', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'sneha1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'MySQL' AND m.module_name = 'SQL Queries'
UNION ALL
SELECT c.course_id, m.module_id, u.user_id, '2027-03-02',
       '10:00:00', '12:00:00', 'Theory', 'Constructors',
       'Scheduled', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'rahul1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'C++' AND m.module_name = 'C++ Classes';

-- 5. Insert 5 teaching logs for completed sessions
INSERT INTO teaching_logs
(schedule_id, staff_id, topics_covered, actual_start_time,
 actual_end_time, hours_completed, remarks, status)
SELECT schedule_id, staff_id, 'Map, filter and find',
       '10:00:00', '12:00:00', 2, 'Practical completed', 'Pending'
FROM schedules
WHERE topic = 'Array methods' AND status = 'Completed'
UNION ALL
SELECT schedule_id, staff_id, 'Single and multilevel inheritance',
       '11:00:00', '13:00:00', 2, 'Theory completed', 'Pending'
FROM schedules
WHERE topic = 'Inheritance' AND status = 'Completed'
UNION ALL
SELECT schedule_id, staff_id, 'INNER JOIN and LEFT JOIN',
       '14:00:00', '16:00:00', 2, 'Practical completed', 'Pending'
FROM schedules
WHERE topic = 'SQL joins' AND status = 'Completed';

-- Add 2 more logs for earlier sessions
INSERT INTO schedules
(course_id, module_id, staff_id, schedule_date, start_time,
 end_time, session_type, topic, status, created_by)
SELECT c.course_id, m.module_id, u.user_id, '2027-01-05',
       '10:00:00', '12:00:00', 'Theory', 'DOM basics',
       'Completed', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'neha1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'MERN Stack' AND m.module_name = 'JavaScript'
UNION ALL
SELECT c.course_id, m.module_id, u.user_id, '2027-01-06',
       '14:00:00', '16:00:00', 'Theory', 'Classes and objects',
       'Completed', a.user_id
FROM courses c
JOIN modules m ON m.course_id = c.course_id
JOIN users u ON u.email = 'rahul1@example.com'
JOIN users a ON a.email = 'amit1@example.com'
WHERE c.course_name = 'Java' AND m.module_name = 'OOP';

INSERT INTO teaching_logs
(schedule_id, staff_id, topics_covered, actual_start_time,
 actual_end_time, hours_completed, remarks, status)
SELECT schedule_id, staff_id, topic, start_time, end_time,
       2, 'Session completed', 'Pending'
FROM schedules
WHERE topic IN ('DOM basics', 'Classes and objects')
  AND status = 'Completed';