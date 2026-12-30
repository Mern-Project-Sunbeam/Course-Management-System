
const path = require('path');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express')
const app = express()
require('dotenv').config({ path: path.join(__dirname, '../.env') });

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
const m = require('./routes/module.route');
app.use('/module', m);

// --- Weekly Schedule Router ---
const weeklyScheduleRouter = require('./routes/W_schedule.route');
app.use('/schedule/weekly', weeklyScheduleRouter);

// --- Daily Schedule Router ---
const n = require('./routes/D_schedule.route');
app.use('/schedule', n);

// --- Staff Router ---
const staffRouter = require('./routes/staff.route');
app.use('/staff', staffRouter);

// --- Course Router ---
const courseRouter = require('./routes/course.route');
app.use('/course', courseRouter);

// --- Start Server ---
app.listen(PORT, () => {
    console.log(`Server is running on port : ${PORT}`);
});
