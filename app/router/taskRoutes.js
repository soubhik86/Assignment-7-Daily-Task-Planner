const express = require('express');
const router = express.Router();
const TaskController = require('../controller/TaskController');
const authCheck = require('../middleware/authCheck');

router.use(authCheck);
router.post('/create/task', TaskController.addTask);
router.put('/update/task/:id', TaskController.editTask);
router.delete('/delete/task/:id', TaskController.deleteTask);
router.patch('/mark-complete/task/:id', TaskController.markCompleted);
router.get('/tasks', TaskController.listTasks);
router.patch('/reorder', TaskController.reorderTasks);

module.exports = router;