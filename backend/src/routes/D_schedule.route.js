const express = require('express');
const router = express.Router();
const {
  addSchedule,
  getSchedules,
  getMySchedules,
  getScheduleById,
  updateScheduleById,
  deleteScheduleById,
} = require('../controllers/D_Schedule.Controller');
const { authenticate, authorise } = require('../middleware/auth.middleware');

// ------------------ schedule routers ---------------
router.post('/add', authenticate, authorise('Admin'), addSchedule);
router.get('/all', authenticate, authorise('Admin'), getSchedules);
router.get('/my', authenticate, authorise('Staff'), getMySchedules);
router.get('/:scheduleId', authenticate, authorise('Admin', 'Staff'), getScheduleById);
router.put('/:scheduleId', authenticate, authorise('Admin'), updateScheduleById);
router.delete('/:scheduleId', authenticate, authorise('Admin'), deleteScheduleById);

module.exports = router;