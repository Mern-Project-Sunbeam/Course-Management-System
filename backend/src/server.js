const express = require('express')
const app = express()
const dotenv = require('dotenv')
dotenv.config()
const PORT = process.env.PORT || 8000;






app.listen(PORT , (err) => {
    console.log(`Server is running on port : ${PORT}`)
})