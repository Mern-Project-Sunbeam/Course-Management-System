const express = require('express')
const app = express()
const dotenv = require('dotenv')
dotenv.config()
const PORT = process.env.PORT || 8000;
const m = require('./routes/module.route')
app.use(express.json())

app.use('/module' , m);

app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})