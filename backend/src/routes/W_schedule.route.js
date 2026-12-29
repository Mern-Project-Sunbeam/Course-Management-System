const express = require('express');
const router = express.Router();
const { addWschedule ,getAllWschedules,getWscheduleById, updateWscheduleById, deleteWscheduleById} = require('../controllers/W_Schedule.controller');

router.post('/add', addWschedule);
router.get('/all', getAllWschedules);
router.get('/:scheduleId',getWscheduleById)
router.put('/:scheduleId',updateWscheduleById)
router.delete('/:scheduleId',deleteWscheduleById)

module.exports = router;