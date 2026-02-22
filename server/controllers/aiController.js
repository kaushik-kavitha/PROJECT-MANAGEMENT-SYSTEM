const aiService = require('../services/aiService');

/**
 * Controller for AI-related operations
 */

// POST /api/ai/generate-description
exports.generateTaskDescription = async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ error: 'Title is required for generation.' });
        }

        const description = await aiService.generateTaskDescription(title);
        res.json({ description });
    } catch (error) {
        console.error('AI Generate Error:', error);
        res.status(500).json({ error: 'Failed to generate task description.' });
    }
};

// POST /api/ai/suggest-priority
exports.suggestPriority = async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ error: 'Title is required for priority suggestion.' });
        }

        const priority = await aiService.suggestPriority(title);
        res.json({ priority });
    } catch (error) {
        console.error('AI Priority Error:', error);
        res.status(500).json({ error: 'Failed to suggest priority.' });
    }
};

// POST /api/ai/generate-summary
exports.generateProjectSummary = async (req, res) => {
    try {
        const { projectTitle, taskCount, doneCount } = req.body;
        if (!projectTitle) {
            return res.status(400).json({ error: 'Project title is required for summary.' });
        }

        const summary = await aiService.generateProjectSummary(projectTitle, taskCount, doneCount);
        res.json({ summary });
    } catch (error) {
        console.error('AI Summary Error:', error);
        res.status(500).json({ error: 'Failed to generate project summary.' });
    }
};
