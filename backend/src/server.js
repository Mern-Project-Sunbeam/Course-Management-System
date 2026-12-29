const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express')
const app = express()
const PORT = process.env.PORT || 8000;


const courseRouter = require('./routes/course.route');
const weeklyScheduleRouter = require('./routes/W_schedule.route');

app.use(express.json())

// --- Module Router ----
const m = require('./routes/module.route');
app.use('/module' , m);

// --- Schedule Router ---
const n = require('./routes/D_schedule.route');
app.use('/schedule',n)

// --- Staff Router ---
const staffRouter = require('./routes/staff.route');
app.use('/staff', staffRouter);

const o = require('./routes/D_schedule.route');
app.use('/schedule', o);

app.use('/course', courseRouter);
app.use('/schedule/weekly', weeklyScheduleRouter);

app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})