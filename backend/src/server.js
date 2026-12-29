const express = require('express')
const app = express()
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') })
const PORT = process.env.PORT || 8000;
const m = require('./routes/module.route')
const staffRouter = require('./routes/staff.route');
app.use(express.json())

app.use('/module' , m);

app.use('/staff', staffRouter);
app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})