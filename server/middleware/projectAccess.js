const Project = require('../models/Project');
const Task = require('../models/Task');

/**
 * Handles project-level access control. 
 * 
 * Admins get full access, while members must be explicitly assigned 
 * to a project to view or modify it. We fetch the project directly 
 * to prevent IDOR and other access bypass attempts.
 */
const checkProjectAccess = async (req, res, next) => {
    try {
        const projectId = req.params.projectId || req.params.id;

        if (!projectId) {
            return res.status(400).json({ error: 'Project ID is required.' });
        }

        // Look up the project and verify it exists
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({ error: 'Project not found.' });
        }

        // Admins can see everything
        if (req.user.role === 'admin') {
            req.project = project; // Attach ONLY after auth passes
            return next();
        }

        // Check if the current member is assigned to this project
        const isAssigned = project.assignedMembers
            .map((m) => m.toString())
            .includes(req.user.id);

        if (!isAssigned) {
            // Do not leak whether project exists — uniform 403
            return res.status(403).json({ error: 'Access denied.' });
        }

        req.project = project; // Attach ONLY after auth passes
        return next();
    } catch (error) {
        console.error('checkProjectAccess Error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

/**
 * canAccessTask — Task-Level Authorization Gate
 *
 * Fetches the task, then delegates to the same project-level access logic.
 * Attaches both req.task and req.project after authorization passes.
 *
 * SECURITY: Task's parent project is fetched from DB, not trusted from the request.
 */
const canAccessTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ error: 'Task not found.' });
        }

        const project = await Project.findById(task.projectId);

        if (!project) {
            return res.status(404).json({ error: 'Parent project not found.' });
        }

        if (req.user.role === 'admin') {
            req.task = task;
            req.project = project;
            return next();
        }

        const isAssigned = project.assignedMembers
            .map((m) => m.toString())
            .includes(req.user.id);

        if (!isAssigned) {
            return res.status(403).json({ error: 'Access denied.' });
        }

        req.task = task;
        req.project = project;
        return next();
    } catch (error) {
        console.error('canAccessTask Error:', error);
        return res.status(500).json({ error: 'Internal server error.' });
    }
};

module.exports = { checkProjectAccess, canAccessTask };
