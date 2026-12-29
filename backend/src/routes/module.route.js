const express = require('express');
const router = express.Router();
const {
  addModule,
  getModulesByCourse,
  getModuleById,
  updateModule,
  deleteModule,
} = require('../controllers/module.controller');
const { authenticate, authorise } = require('../middleware/auth.middleware');

// ------------------ module routers ---------------
router.post('/add', authenticate, authorise('Admin'), addModule);
router.get('/course/:courseId', authenticate, authorise('Admin', 'Staff'), getModulesByCourse);
router.get('/:moduleId', authenticate, authorise('Admin', 'Staff'), getModuleById);
router.put('/:moduleId', authenticate, authorise('Admin'), updateModule);
router.delete('/:moduleId', authenticate, authorise('Admin'), deleteModule);

module.exports = router;