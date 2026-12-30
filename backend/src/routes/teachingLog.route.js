
const express = require('express');
const router = express.Router();

const {
    authenticate,
    authorise
} = require('../middleware/auth.middleware');

const {
    addTeachingLog,
    getMyLogs,
    getAllLogs,
    getLogById,
    updateTeachingLog,
    deleteTeachingLog,
    reviewTeachingLog
} = require('../controllers/teachingLog.controller');

// Staff APIs
router.post('/add', authenticate, authorise('Staff'), addTeachingLog);
router.get('/my', authenticate, authorise('Staff'), getMyLogs);
router.put('/:logId', authenticate, authorise('Staff'), updateTeachingLog);
router.delete('/:logId', authenticate, authorise('Staff'), deleteTeachingLog);

// Admin APIs
router.get('/all', authenticate, authorise('Admin'), getAllLogs);
router.put('/:logId/review', authenticate, authorise('Admin'), reviewTeachingLog);

// Admin and Staff APIs
router.get('/:logId', authenticate, authorise('Admin', 'Staff'), getLogById);

module.exports = router;
