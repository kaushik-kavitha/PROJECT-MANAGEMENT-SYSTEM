const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const auth = require('../middleware/auth');
const { checkProjectAccess, canAccessTask } = require('../middleware/projectAccess');

// All task routes require authentication
router.use(auth);

// Tasks scoped to a project (Access checked by middleware)
router.get('/projects/:projectId/tasks', checkProjectAccess, taskController.getTasksByProject);
router.post('/projects/:projectId/tasks', checkProjectAccess, taskController.createTask);

// Task-level operations (Access checked by middleware)
router.put('/tasks/:id', canAccessTask, taskController.updateTask);
router.delete('/tasks/:id', canAccessTask, taskController.deleteTask);

module.exports = router;
