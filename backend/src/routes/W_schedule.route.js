const express = require('express');
const router = express.Router();
const {
    addWschedule,
    getAllWschedules,
    getWscheduleById,
    updateWscheduleById,
    deleteWscheduleById,
} = require('../controllers/W_Schedule.controller');
const { authenticate, authorise } = require('../middleware/auth.middleware');

router.post('/add', authenticate, authorise('Admin'), addWschedule);
router.get('/all', authenticate, authorise('Admin'), getAllWschedules);
router.get('/:scheduleId', authenticate, authorise('Admin', 'Staff'), getWscheduleById);
router.put('/:scheduleId', authenticate, authorise('Admin'), updateWscheduleById);
router.delete('/:scheduleId', authenticate, authorise('Admin'), deleteWscheduleById);

module.exports = router;