const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const express = require('express')
const app = express()
const PORT = process.env.PORT || 8000;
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

// --- Login Router ---
const logIn = require('./routes/login.route')
app.use('/signIn' , logIn)


app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})