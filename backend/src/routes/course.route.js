const express = require('express')
const router = express.Router()

const  {
     addCourse,
    getAllCourses,
    getCourseById,
    updateCourseById,
    deleteById,
} =require('../controllers/course.controller')
const { authenticate, authorise } = require('../middleware/auth.middleware')

// ---------------------course router-----------------------
router.post('/add',authenticate,authorise('admin'),addCourse)
router.get('/all',authenticate,authorise('admin','staff'),getAllCourses)
router.get('/:courseId',authenticate,authorise('admin','staff'),getCourseById)
router.put('/update/:courseId',authenticate,authorise('admin'),updateCourseById)
router.delete('/:courseId',authenticate,authorise('admin'),deleteById)

module.exports=router