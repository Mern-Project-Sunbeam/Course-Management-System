const express = require('express')
const { authenticate, authorise } = require('../middleware/auth.middleware')
const { getAdminDashBoard, getStaffDashboard } = require('../controllers/dashboard.controller')
const router = express.Router()


router.get('/admin' , authenticate , authorise('Admin') , getAdminDashBoard);
router.get('/staff' , authenticate , authorise('Staff') , getStaffDashboard);


module.exports = router;