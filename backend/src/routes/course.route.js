const express = require('express')
const router = express.Router()

const  {
     addCourse,
    getAllCourses,
    getCourseById,
    updateCourseById,
    deleteById,
} =require('../controllers/course.controller')

// ---------------------course router-----------------------
router.post('/add',addCourse)
router.get('/all',getAllCourses)
router.get('/:courseId',getCourseById)
router.put('/update/:courseId',updateCourseById)
router.delete('/:courseId',deleteById)

module.exports=router