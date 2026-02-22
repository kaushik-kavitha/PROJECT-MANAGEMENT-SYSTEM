/**
 * AI Service Layer - Backend
 * 
 * Uses the Strategy Pattern to allow swapping AI providers.
 * 
 * To switch to OpenAI:
 *   1. Set OPENAI_API_KEY in your .env file
 *   2. Change the last line to: module.exports = new OpenAIService();
 */

// ─────────────────────────────────────────────
// Description templates for MockAIService
// ─────────────────────────────────────────────
const descriptionTemplates = {
    design: [
        'Create wireframes and visual mockups for the interface. Define typography, color palette, and spacing guidelines to ensure consistency with the existing design system.',
        'Develop high-fidelity prototypes incorporating user feedback. Validate accessibility standards and responsive behavior across breakpoints.',
    ],
    implement: [
        'Write clean, maintainable code following established patterns. Include unit tests for critical paths and ensure proper error handling throughout.',
        'Build the feature with proper separation of concerns. Document the API contract and integration points for other modules.',
    ],
    test: [
        'Create comprehensive test cases covering edge cases and failure scenarios. Verify integration points and validate data consistency.',
        'Execute regression testing to ensure no existing functionality is impacted. Document test results and coverage metrics.',
    ],
    review: [
        'Conduct thorough code review focusing on security, performance, and maintainability. Verify adherence to coding standards and best practices.',
        'Analyze the implementation for potential improvements. Check for proper error handling, logging, and monitoring instrumentation.',
    ],
    fix: [
        'Investigate the root cause of the reported issue. Implement a targeted fix with regression tests to prevent recurrence.',
        'Debug and resolve the identified problem. Verify the fix across all affected environments and update documentation accordingly.',
    ],
    setup: [
        'Configure the development environment and tooling. Establish CI/CD pipelines and deployment procedures for the module.',
        'Initialize project scaffolding with proper folder structure. Set up linting, formatting, and pre-commit hooks.',
    ],
    migrate: [
        'Plan and execute the data migration with rollback procedures. Validate data integrity post-migration and update schema documentation.',
        'Assess the migration scope and dependencies. Create a phased approach to minimize downtime and risk.',
    ],
    document: [
        'Write technical documentation covering architecture decisions, API specifications, and usage examples. Keep documentation co-located with code.',
        'Create user-facing documentation with clear instructions and troubleshooting guides. Include diagrams for complex workflows.',
    ],
};

const keywordMap = {
    design: ['design', 'ui', 'ux', 'mockup', 'wireframe', 'layout', 'prototype'],
    implement: ['implement', 'build', 'create', 'develop', 'add', 'feature', 'integrate'],
    test: ['test', 'qa', 'quality', 'verify', 'validate', 'check'],
    review: ['review', 'audit', 'inspect', 'evaluate', 'assess'],
    fix: ['fix', 'bug', 'resolve', 'debug', 'patch', 'issue', 'error'],
    setup: ['setup', 'configure', 'install', 'initialize', 'scaffold'],
    migrate: ['migrate', 'migration', 'upgrade', 'transfer', 'convert'],
    document: ['document', 'docs', 'readme', 'guide', 'write'],
};

// ─────────────────────────────────────────────
// Abstract-style base class (IAIService interface)
// All AI providers must extend this and implement each method.
// ─────────────────────────────────────────────
class IAIService {
    /**
     * Generate a task description from a title.
     * @param {string} title
     * @returns {Promise<string>}
     */
    async generateTaskDescription(title) { // eslint-disable-line no-unused-vars
        throw new Error('generateTaskDescription() must be implemented by subclass.');
    }

    /**
     * Suggest a priority level based on title keywords.
     * @param {string} title
     * @returns {Promise<'low'|'medium'|'high'>}
     */
    async suggestPriority(title) { // eslint-disable-line no-unused-vars
        throw new Error('suggestPriority() must be implemented by subclass.');
    }

    /**
     * Generate a project summary string.
     * @param {string} projectTitle
     * @param {number} taskCount
     * @param {number} doneCount
     * @returns {Promise<string>}
     */
    async generateProjectSummary(projectTitle, taskCount, doneCount) { // eslint-disable-line no-unused-vars
        throw new Error('generateProjectSummary() must be implemented by subclass.');
    }
}

// ─────────────────────────────────────────────
// MockAIService — no external dependencies
// Uses keyword matching to produce realistic descriptions.
// ─────────────────────────────────────────────
class MockAIService extends IAIService {
    _findCategory(title) {
        const lower = title.toLowerCase();
        for (const [category, words] of Object.entries(keywordMap)) {
            if (words.some((w) => lower.includes(w))) return category;
        }
        return 'implement'; // sensible default
    }

    async generateTaskDescription(title) {
        const category = this._findCategory(title);
        const templates = descriptionTemplates[category] || descriptionTemplates.implement;
        return templates[Math.floor(Math.random() * templates.length)];
    }

    async suggestPriority(title) {
        const lower = title.toLowerCase();
        const high = ['urgent', 'critical', 'blocker', 'security', 'crash', 'production', 'hotfix'];
        const low = ['minor', 'nice to have', 'optional', 'cosmetic', 'typo', 'cleanup'];
        if (high.some((k) => lower.includes(k))) return 'high';
        if (low.some((k) => lower.includes(k))) return 'low';
        return 'medium';
    }

    async generateProjectSummary(projectTitle, taskCount, doneCount) {
        const progress = taskCount > 0 ? Math.round((doneCount / taskCount) * 100) : 0;
        return `Project "${projectTitle}" has ${taskCount} task(s) with a ${progress}% completion rate. ${doneCount} done, ${taskCount - doneCount} remaining.`;
    }
}

// ─────────────────────────────────────────────
// OpenAIService — real GPT-powered descriptions
// Requires: OPENAI_API_KEY in .env and `npm install openai`
// ─────────────────────────────────────────────
const OpenAI = require('openai');

class OpenAIService extends IAIService {
    constructor() {
        super();
        this.client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        this.fallback = new MockAIService();
    }

    async generateTaskDescription(title) {
        try {
            const chat = await this.client.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are a professional project manager. Write concise, actionable task descriptions in 2-3 sentences. Be specific and practical.' },
                    { role: 'user', content: `Write a description for a task titled: "${title}"` },
                ],
                max_tokens: 120,
            });
            return chat.choices[0].message.content.trim();
        } catch (error) {
            console.error('OpenAI Description Error (falling back to Mock):', error.message);
            return this.fallback.generateTaskDescription(title);
        }
    }

    async suggestPriority(title) {
        try {
            const chat = await this.client.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are a project management assistant. Respond with ONLY one word: low, medium, or high. No explanation.' },
                    { role: 'user', content: `What priority level should a task titled "${title}" have?` },
                ],
                max_tokens: 5,
            });
            const priority = chat.choices[0].message.content.trim().toLowerCase();
            if (['low', 'medium', 'high'].includes(priority)) return priority;
            return 'medium';
        } catch (error) {
            console.error('OpenAI Priority Error (falling back to Mock):', error.message);
            return this.fallback.suggestPriority(title);
        }
    }

    async generateProjectSummary(projectTitle, taskCount, doneCount) {
        try {
            const progress = taskCount > 0 ? Math.round((doneCount / taskCount) * 100) : 0;
            const chat = await this.client.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: 'You are a project status reporter. Write a single, concise sentence summarizing the project status.' },
                    { role: 'user', content: `Project: "${projectTitle}" | Tasks: ${taskCount} total | Done: ${doneCount} | Progress: ${progress}%` },
                ],
                max_tokens: 80,
            });
            return chat.choices[0].message.content.trim();
        } catch (error) {
            console.error('OpenAI Summary Error (falling back to Mock):', error.message);
            return this.fallback.generateProjectSummary(projectTitle, taskCount, doneCount);
        }
    }
}

// ─────────────────────────────────────────────
// ✅ ACTIVE SERVICE
// ─────────────────────────────────────────────
module.exports = new OpenAIService();
// module.exports = new MockAIService(); // ← fallback if no API key
