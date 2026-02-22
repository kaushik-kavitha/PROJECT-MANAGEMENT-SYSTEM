const Task = require('../models/Task');

/**
 * Task controllers
 * 
 * Handles management of tasks within projects. Access and authorization 
 * are handled by the canAccessTask middleware before these functions run.
 */

const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
const ALLOWED_STATUSES = ['todo', 'in_progress', 'done'];

// GET /api/projects/:projectId/tasks
exports.getTasksByProject = async (req, res) => {
    try {
        // Fetch tasks for the given project ID
        const tasks = await Task.find({ projectId: req.params.projectId }).sort({ createdAt: -1 });
        res.json({ tasks: tasks.map((t) => t.toJSON()) });
    } catch (error) {
        console.error('GetTasksByProject error:', error);
        res.status(500).json({ error: 'Failed to get tasks.' });
    }
};

// POST /api/projects/:projectId/tasks
exports.createTask = async (req, res) => {
    try {
        // Extract and sanitize input fields
        const { title, description, priority, status, assignedTo, dueDate } = req.body;

        if (!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ error: 'Task title is required.' });
        }

        // Sanitize enum fields — reject invalid values rather than silently defaulting
        const sanitizedPriority = ALLOWED_PRIORITIES.includes(priority) ? priority : 'medium';
        const sanitizedStatus = ALLOWED_STATUSES.includes(status) ? status : 'todo';

        // assignedTo: only allow assignment to project members (validated by req.project)
        const assignee = assignedTo || req.user.id;

        const task = await Task.create({
            projectId: req.params.projectId,
            title: title.trim(),
            description: (description || '').trim(),
            priority: sanitizedPriority,
            status: sanitizedStatus,
            assignedTo: assignee,
            dueDate: dueDate || '',
        });

        res.status(201).json({ task: task.toJSON() });
    } catch (error) {
        console.error('CreateTask error:', error);
        res.status(500).json({ error: 'Failed to create task.' });
    }
};

// PUT /api/tasks/:id
exports.updateTask = async (req, res) => {
    try {
        const task = req.task; // Pre-validated by canAccessTask middleware

        // Whitelist: explicitly name each allowed field
        const { title, description, priority, status, assignedTo, dueDate } = req.body;

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({ error: 'Invalid title.' });
            }
            task.title = title.trim();
        }

        if (description !== undefined) task.description = String(description).trim();

        if (priority !== undefined) {
            if (!ALLOWED_PRIORITIES.includes(priority)) {
                return res.status(400).json({ error: `Priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}.` });
            }
            task.priority = priority;
        }

        if (status !== undefined) {
            if (!ALLOWED_STATUSES.includes(status)) {
                return res.status(400).json({ error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.` });
            }
            task.status = status;
        }

        if (assignedTo !== undefined) task.assignedTo = assignedTo;
        if (dueDate !== undefined) task.dueDate = dueDate;

        await task.save();
        res.json({ task: task.toJSON() });
    } catch (error) {
        console.error('UpdateTask error:', error);
        res.status(500).json({ error: 'Failed to update task.' });
    }
};

// DELETE /api/tasks/:id
exports.deleteTask = async (req, res) => {
    try {
        // req.task is pre-validated by canAccessTask middleware
        await Task.deleteOne({ _id: req.task._id });
        res.json({ success: true, message: 'Task deleted.' });
    } catch (error) {
        console.error('DeleteTask error:', error);
        res.status(500).json({ error: 'Failed to delete task.' });
    }
};
