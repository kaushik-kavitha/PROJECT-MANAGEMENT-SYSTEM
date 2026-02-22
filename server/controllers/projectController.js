const Project = require('../models/Project');
const Task = require('../models/Task');

/**
 * Project controllers
 * 
 * These functions handle the logic for project CRUD operations.
 * Access is pre-validated by the projectAccess middleware.
 */

// GET /api/projects
// List projects — DB-level query already scoped by role
exports.getProjects = async (req, res) => {
    try {
        let projects;

        if (req.user.role === 'admin') {
            projects = await Project.find().sort({ createdAt: -1 });
        } else {
            // Members see ONLY projects they are explicitly assigned to
            projects = await Project.find({ assignedMembers: req.user.id }).sort({ createdAt: -1 });
        }

        res.json({ projects: projects.map((p) => p.toJSON()) });
    } catch (error) {
        console.error('GetProjects error:', error);
        res.status(500).json({ error: 'Failed to get projects.' });
    }
};

// GET /api/projects/:id
// Access pre-validated by checkProjectAccess. Serve from req.project.
exports.getProjectById = (req, res) => {
    // req.project is guaranteed to be set and authorized by middleware
    res.json({ project: req.project.toJSON() });
};

// POST /api/projects
// Admin-only (enforced in route layer by requireRole('admin'))
exports.createProject = async (req, res) => {
    try {
        const { title, description, assignedMembers } = req.body;

        if (!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ error: 'Project title is required.' });
        }

        // Validate assignedMembers is an array if provided
        const sanitizedMembers = Array.isArray(assignedMembers) ? assignedMembers : [];

        const project = await Project.create({
            title: title.trim(),
            description: (description || '').trim(),
            createdBy: req.user.id,
            assignedMembers: sanitizedMembers,
        });

        res.status(201).json({ project: project.toJSON() });
    } catch (error) {
        console.error('CreateProject error:', error);
        res.status(500).json({ error: 'Failed to create project.' });
    }
};

// Update project details. Note: membership updates are restricted to Admins.
exports.updateProject = async (req, res) => {
    try {
        const project = req.project; // Pre-validated and pre-fetched by middleware

        // Whitelist only safe, non-privileged fields
        const { title, description } = req.body;

        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({ error: 'Invalid title.' });
            }
            project.title = title.trim();
        }

        if (description !== undefined) {
            project.description = String(description).trim();
        }

        // assignedMembers mutation is ADMIN-ONLY — handled below
        if (req.body.assignedMembers !== undefined) {
            if (req.user.role !== 'admin') {
                // Explicitly block — this is a mass-assignment attack vector
                return res.status(403).json({ error: 'Only admins can modify project membership.' });
            }
            if (!Array.isArray(req.body.assignedMembers)) {
                return res.status(400).json({ error: 'assignedMembers must be an array.' });
            }
            project.assignedMembers = req.body.assignedMembers;
        }

        await project.save();
        res.json({ project: project.toJSON() });
    } catch (error) {
        console.error('UpdateProject error:', error);
        res.status(500).json({ error: 'Failed to update project.' });
    }
};

// DELETE /api/projects/:id
// Admin-only (enforced in route layer by requireRole('admin') + checkProjectAccess)
exports.deleteProject = async (req, res) => {
    try {
        const project = req.project; // Pre-validated by middleware

        // Cascade delete all tasks belonging to this project
        await Task.deleteMany({ projectId: project._id });
        await Project.deleteOne({ _id: project._id });

        res.json({ success: true, message: 'Project and associated tasks deleted.' });
    } catch (error) {
        console.error('DeleteProject error:', error);
        res.status(500).json({ error: 'Failed to delete project.' });
    }
};
