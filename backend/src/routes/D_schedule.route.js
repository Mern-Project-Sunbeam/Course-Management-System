const express = require('express')
const router = express.Router()
const {
    addSchedule,
    getSchedules,
    getScheduleById,
    updateScheduleById,
    deleteScheduleById
} = require('../controllers/D_Schedule.Controller')

router.post('/add',addSchedule)
router.get('/all',getSchedules)
router.get('/:scheduleId',getScheduleById)
router.put('/:scheduleId',updateScheduleById)
router.delete('/:scheduleId',deleteScheduleById)

module.exports = router