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

// ------------------ staff routers ---------------
router.post('/add', addStaff);
router.get('/all', getAllStaff);
router.get('/:staffId', getStaffById);
router.put('/update/:staffId', updateStaffById);
router.delete('/deactivate/:staffId', deactivateStaff);
router.put('/activate/:staffId', activateStaff);

module.exports = router;