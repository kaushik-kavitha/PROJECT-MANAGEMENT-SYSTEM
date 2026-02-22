import { Priority } from "@/types";
import { apiFetch } from "./api";

/**
 * Interface for AI Service
 * The implementation now calls the backend API to handle AI logic.
 * This ensures "Zero Frontend Trust" and allows for secure AI provider integration on the server.
 */
export interface IAIService {
    generateTaskDescription(title: string): Promise<string>;
    suggestPriority(title: string): Promise<Priority>;
    generateProjectSummary(projectTitle: string, taskCount: number, doneCount: number): Promise<string>;
}

class BackendAIService implements IAIService {
    async generateTaskDescription(title: string): Promise<string> {
        try {
            const data = await apiFetch("/ai/generate-description", {
                method: "POST",
                body: JSON.stringify({ title }),
            });
            return data.description;
        } catch (error) {
            console.error("AI Description Error:", error);
            return "Failed to generate description. Please try again.";
        }
    }

    async suggestPriority(title: string): Promise<Priority> {
        try {
            const data = await apiFetch("/ai/suggest-priority", {
                method: "POST",
                body: JSON.stringify({ title }),
            });
            return data.priority as Priority;
        } catch (error) {
            console.error("AI Priority Error:", error);
            return "medium";
        }
    }

    async generateProjectSummary(projectTitle: string, taskCount: number, doneCount: number): Promise<string> {
        try {
            const data = await apiFetch("/ai/generate-summary", {
                method: "POST",
                body: JSON.stringify({ projectTitle, taskCount, doneCount }),
            });
            return data.summary;
        } catch (error) {
            console.error("AI Summary Error:", error);
            return "Failed to generate project summary.";
        }
    }
}

/**
 * Concrete instance of the AI Service.
 * The logic is now handled by the backend.
 */
export const aiService: IAIService = new BackendAIService();
