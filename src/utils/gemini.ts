import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Task, Priority, Category } from "../types";

/**
 * Result of an AI operation.
 */
export interface AIResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Basic chat message structure.
 */
export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

/**
 * A proposal from the AI to perform an action on the data.
 */
export interface AIActionProposal {
  type: 'CREATE_TASK' | 'EDIT_TASK' | 'DELETE_TASK' | 'NONE';
  taskData?: {
    title?: string;
    description?: string;
    priority?: Priority;
    category?: Category;
    subject?: string;
    dueDate?: number;
    id?: string; // For Edit/Delete
  };
  explanation: string;
}

/**
 * Structured suggestion for the next task.
 */
export interface NextTaskSuggestion {
  taskId: string;
  taskTitle: string;
  reason: string;
  motivation: string;
}

/**
 * Structured study plan session.
 */
export interface StudySession {
  time: string;
  activity: string;
  duration: string;
  isBreak: boolean;
}

/**
 * Professional service layer for Gemini AI interactions.
 * Upgraded to support structured JSON outputs and conversational chat.
 */

/**
 * Utility to extract and parse JSON from AI response.
 * Handles cases where AI wraps JSON in markdown blocks.
 */
const parseAIResponse = <T>(text: string): T => {
  try {
    // 1. Try direct parse
    return JSON.parse(text);
  } catch (e) {
    // 2. Try stripping markdown blocks
    const cleaned = text.replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch (e2) {
      // 3. Last ditch attempt: extract anything between { } or [ ]
      const match = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      if (match) {
        return JSON.parse(match[0]);
      }
      throw new Error("Could not find valid JSON in AI response");
    }
  }
};

/**
 * Validates the API key and returns it.
 */
const getValidatedKey = (apiKey: string): string | null => {
  const key = apiKey || import.meta.env.VITE_GEMINI_API_KEY;
  if (!key || key.trim().length < 10) return null;
  return key.trim();
};

/**
 * Standard Model Factory.
 */
const getModel = (apiKey: string, useJson = true) => {
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ 
    model: "gemini-1.5-flash",
    ...(useJson ? { generationConfig: { responseMimeType: "application/json" } } : {})
  });
};

/**
 * Suggests the best next task via structured JSON.
 */
export const suggestNextBestTaskStructured = async (tasks: Task[], apiKey: string): Promise<AIResult<NextTaskSuggestion>> => {
  const key = getValidatedKey(apiKey);
  if (!key) return { success: false, error: "Please add your Gemini API key in Settings" };
  if (tasks.length === 0) return { success: false, error: "No tasks available to analyze" };

  console.group("🤖 AI: Suggest Task");
  console.log("Input Tasks:", tasks.length);

  try {
    const model = getModel(key);
    const prompt = `
      Analyze these student tasks and pick the absolute best one to do NOW.
      Tasks: ${JSON.stringify(tasks.map(t => ({ id: t.id, title: t.title, priority: t.priority, due: t.dueDate })))}
      
      Respond STRICTLY in JSON:
      {
        "taskId": "id of the task",
        "taskTitle": "title of the task",
        "reason": "short logical reason why this was picked",
        "motivation": "one-line encouraging tip"
      }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    console.log("Raw Response:", responseText);

    const suggestion = parseAIResponse<NextTaskSuggestion>(responseText);
    console.groupEnd();
    return { success: true, data: suggestion };
  } catch (error: any) {
    console.error("AI Error:", error);
    console.groupEnd();
    
    if (error.message?.includes("API_KEY_INVALID")) {
      return { success: false, error: "Invalid API key. Please check your Gemini settings." };
    }
    return { success: false, error: "Failed to generate AI suggestion. Check your connection or API limit." };
  }
};

/**
 * Generates a structured study plan as a list of session blocks.
 */
export const generateStudyPlanStructured = async (tasks: Task[], apiKey: string): Promise<AIResult<StudySession[]>> => {
  const key = getValidatedKey(apiKey);
  if (!key) return { success: false, error: "Please add your API key in Settings" };

  console.group("📅 AI: Generate Study Plan");

  try {
    const model = getModel(key);
    const prompt = `
      Create a focused 4-hour study plan for these tasks:
      ${tasks.map(t => t.title).join(", ")}
      
      Respond STRICTLY in JSON:
      [
        { "time": "9:00 AM", "activity": "Deep Work on [Task Name]", "duration": "50m", "isBreak": false },
        { "time": "9:50 AM", "activity": "Hydration Break", "duration": "10m", "isBreak": true },
        ...
      ]
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    console.log("Raw Response:", responseText);

    const plan = parseAIResponse<StudySession[]>(responseText);
    console.groupEnd();
    return { success: true, data: plan };
  } catch (error: any) {
    console.error("AI Error:", error);
    console.groupEnd();
    if (error.message?.includes("API_KEY_INVALID")) {
      return { success: false, error: "Invalid API key" };
    }
    return { success: false, error: "Could not generate roadmap. Please try again later." };
  }
};

/**
 * Processes a chat interaction and returns a response plus optional action proposal.
 */
export const processAIChat = async (
  messages: ChatMessage[], 
  currentTasks: Task[], 
  apiKey: string
): Promise<AIResult<{ response: string, proposal?: AIActionProposal }>> => {
  const key = getValidatedKey(apiKey);
  if (!key) return { success: false, error: "Please add your Gemini API key in Settings to use the Assistant" };

  console.group("💬 AI: Chat Processing");

  try {
    const model = getModel(key);
    
    const systemContext = `
      You are the StudentOS AI Assistant. Your goal is to help students manage assignments.
      Current Tasks: ${JSON.stringify(currentTasks.map(t => ({ id: t.id, title: t.title, subject: t.subject, priority: t.priority, column: t.columnId })))}
      
      Rules:
      1. Be helpful, professional, and encouraging.
      2. If the user wants to add/edit/delete a task, include a "proposal" object in your JSON response.
      3. For CREATE_TASK, provide title, description, priority, category, and subject.
      
      Respond STRICTLY in JSON:
      {
        "response": "Your visible chat message to the user",
        "proposal": {
          "type": "CREATE_TASK" | "EDIT_TASK" | "DELETE_TASK" | "NONE",
          "taskData": { ... },
          "explanation": "Brief explanation of why you're proposing this action"
        }
      }
    `;

    const chat = model.startChat({
      history: messages.slice(0, -1).map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }))
    });

    const lastMessage = messages[messages.length - 1].content;
    const finalPrompt = `${systemContext}\n\nUser Message: ${lastMessage}`;
    
    const result = await chat.sendMessage(finalPrompt);
    const responseText = result.response.text();
    console.log("Raw Response:", responseText);

    const data = parseAIResponse<{ response: string, proposal?: AIActionProposal }>(responseText);
    console.groupEnd();
    return { success: true, data };
  } catch (error: any) {
    console.error("Chat AI Error:", error);
    console.groupEnd();

    // Fallback: If JSON fails but we have text, return as a simple response
    if (error.message?.includes("Invalid JSON") || error.message?.includes("Could not find valid JSON")) {
       return { 
         success: true, 
         data: { response: "I processed your request, but I had trouble formatting the response correctly. Try being more specific about the task details!" } 
       };
    }

    if (error.message?.includes("API_KEY_INVALID")) {
      return { success: false, error: "Invalid API key" };
    }
    return { success: false, error: "AI Assistant is briefly unavailable. Check your Quota and Key." };
  }
};

/**
 * Original metadata recommender.
 */
export const recommendTaskMetadata = async (title: string, description: string, apiKey: string) => {
  const key = getValidatedKey(apiKey);
  if (!key || !title.trim()) return null;

  try {
    const model = getModel(key);
    const prompt = `
      Analyze this task title and description for a student.
      Title: ${title}
      Description: ${description}
      Respond STRICTLY in JSON: {"priority": "High"|"Medium"|"Low", "subject": "ShortCategory"}
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return parseAIResponse<{ priority: Priority, subject: string }>(text);
  } catch (error) {
    console.warn("AI metadata rec failed:", error);
    return null;
  }
};
