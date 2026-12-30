const path = require('path');

// Load environment variables
require('dotenv').config({
    path: path.resolve(__dirname, '../.env')
});

const express = require('express');
const app = express();

const PORT = process.env.PORT || 8000;

app.use(express.json());

// --- Server Health Check ---
app.get('/test', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server started successfully'
    });
});

// --- Login Router ---
const loginRouter = require('./routes/login.route');
app.use('/auth/login', loginRouter);

// --- Module Router ---
const moduleRouter = require('./routes/module.route');
app.use('/module', moduleRouter);

// --- Weekly Schedule Router ---
const weeklyScheduleRouter = require('./routes/W_schedule.route');
app.use('/schedule/weekly', weeklyScheduleRouter);

// --- Daily Schedule Router ---
const dailyScheduleRouter = require('./routes/D_schedule.route');
app.use('/schedule', dailyScheduleRouter);

// --- Staff Router ---
const staffRouter = require('./routes/staff.route');
app.use('/staff', staffRouter);

// --- Course Router ---
const courseRouter = require('./routes/course.route');
app.use('/course', courseRouter);

// --- Teaching Log Router ---
const teachingLogRouter = require('./routes/teachingLog.route');
app.use('/logs', teachingLogRouter);

// --- DashBoard Router --- 
const dashboard = require('./routes/dashboard.route')
app.use('/dashboard' , dashboard)

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on port: ${PORT}`);
});
