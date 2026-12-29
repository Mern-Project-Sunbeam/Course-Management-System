const express = require('express');
const router = express.Router();
const {
  addStaff,
  getAllStaff,
  getStaffById,
  updateStaffById,
  deactivateStaff,
  activateStaff,
} = require('../controllers/staff.controller');
const { authenticate, authorise } = require('../middleware/auth.middleware');

// ------------------ staff routers ---------------
router.post('/add', authenticate, authorise('Admin'), addStaff);
router.get('/all', authenticate, authorise('Admin'), getAllStaff);
router.get('/:staffId', authenticate, authorise('Admin', 'Staff'), getStaffById);
router.put('/update/:staffId', authenticate, authorise('Admin'), updateStaffById);
router.delete('/deactivate/:staffId', authenticate, authorise('Admin'), deactivateStaff);
router.put('/activate/:staffId', authenticate, authorise('Admin'), activateStaff);

module.exports = router;