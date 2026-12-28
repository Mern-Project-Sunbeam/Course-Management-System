const express = require('express');
const router = express.Router();
const {
  addModule,
  getModulesByCourse,
  getModuleById,
  updateModule,
  deleteModule,
} = require('../controllers/module.controller');

// ------------------ module routers ---------------
router.post('/add', addModule);
router.get('/course/:courseId', getModulesByCourse);
router.get('/:moduleId', getModuleById);
router.put('/:moduleId', updateModule);
router.delete('/:moduleId', deleteModule);

module.exports = router;