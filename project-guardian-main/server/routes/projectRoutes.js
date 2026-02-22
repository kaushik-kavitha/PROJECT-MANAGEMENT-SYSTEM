const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const auth = require('../middleware/auth');
const { requireRole } = require('../middleware/rbac');
const { checkProjectAccess } = require('../middleware/projectAccess');

/**
 * Route Security Architecture:
 *
 * Every route that touches a specific project uses TWO middleware layers:
 *  1. checkProjectAccess — verifies the caller has access to this project (IDOR prevention)
 *  2. requireRole('admin') — on mutating routes, further restricts to admins only
 *
 * This "defense in depth" means even if one layer fails, the other blocks the attack.
 *
 * Order matters:
 *  auth → checkProjectAccess → requireRole → controller
 */

// All routes require valid, DB-verified session
router.use(auth);

// GET /api/projects — list projects visible to caller (scoped in controller)
router.get('/', projectController.getProjects);

// GET /api/projects/:id — any authenticated user with project access
router.get('/:id', checkProjectAccess, projectController.getProjectById);

// POST /api/projects — create project (ADMIN ONLY)
router.post('/', requireRole('admin'), projectController.createProject);

// PUT /api/projects/:id — modify project (ADMIN ONLY + must have project access)
// Double guard: requireRole('admin') blocks members BEFORE the DB fetch in checkProjectAccess
router.put('/:id', requireRole('admin'), checkProjectAccess, projectController.updateProject);

// DELETE /api/projects/:id — delete project (ADMIN ONLY + must have project access)
router.delete('/:id', requireRole('admin'), checkProjectAccess, projectController.deleteProject);

module.exports = router;
