const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const express = require('express')
const app = express()
const PORT = process.env.PORT || 8000;
const m = require('./routes/module.route');
const n = require('./routes/D_schedule.route');
const staffRouter = require('./routes/staff.route');
const courseRouter = require('./routes/course.route');

app.use(express.json())

app.use('/module' , m);
app.use('/schedule',n)

app.use('/staff', staffRouter);

app.use('/course', courseRouter);

app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})