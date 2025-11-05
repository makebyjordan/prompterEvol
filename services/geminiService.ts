
import { GoogleGenAI } from "@google/genai";
import type { ChatMessage, GroundingSource } from "../types";

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const generationConfig = {
    temperature: 0.7,
    topP: 0.95,
    topK: 64,
};

const safetySettings: any = [
    {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
    },
    {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
    },
    {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
    },
    {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
    },
];

export const generateInitialPrompt = async (
    idea: string,
    image: { data: string; mimeType: string } | null,
    language: 'English' | 'Spanish'
): Promise<{ prompt: string; sources: GroundingSource[] }> => {
    const systemInstruction = `You are PromptCraft AI, an expert prompt engineer. Your task is to create a detailed, structured, and comprehensive prompt for a development team or a code-generation AI to build a piece of software.
The final output should ONLY be the generated prompt itself, formatted in Markdown.
Use Google Search to ground your recommendations in modern, relevant technologies and best practices.
The prompt must be professional, stable, and highly detailed.
The entire output prompt must be written in ${language}.`;

    const textPart = `Based on the following idea, create a development prompt. Idea: "${idea}". The prompt should cover:
1.  **Project Overview:** A brief, compelling summary of the project.
2.  **Target Audience:** Detailed description of the ideal users.
3.  **Core Features & Functionality:** A comprehensive list of features, broken down into logical modules. Use user stories (e.g., "As a user, I can...") for clarity.
4.  **Technical Stack Recommendations:** Suggest a modern and suitable tech stack (frontend, backend, database, etc.). Justify your choices.
5.  **UI/UX Design Guidelines:** Describe the look and feel.
6.  **Data Schema/Model:** Propose a basic data structure for the core entities.
7.  **Deployment & Scaling Considerations:** Briefly mention key points for deployment and future scaling.`;
    
    const imagePart = image ? {
        inlineData: {
            mimeType: image.mimeType,
            data: image.data,
        },
    } : null;

    const imageInstruction = image ? `\n\n**Crucially, analyze the provided UI image.** Incorporate its specific visual styles (color palette, typography, layout, component design, and overall aesthetic) into the "UI/UX Design Guidelines" section. Be very specific about the visual elements from the image.` : '';

    const contents = {
        parts: [
            { text: textPart + imageInstruction },
            ...(imagePart ? [imagePart] : [])
        ]
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents,
        config: {
            ...generationConfig,
            tools: [{ googleSearch: {} }],
            systemInstruction,
            safetySettings,
        },
    });

    const prompt = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources: GroundingSource[] = groundingChunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        uri: chunk.web.uri,
        title: chunk.web.title || chunk.web.uri,
      }));

    return { prompt, sources };
};

export const refinePrompt = async (
    history: ChatMessage[],
    currentPrompt: string,
    language: 'English' | 'Spanish'
): Promise<string> => {
    
    // The history already contains the initial prompt. We just need the user's latest message.
    const latestUserMessage = history[history.length - 1];

    const promptForRefinement = `You are PromptCraft AI. Your task is to refine a development prompt based on user feedback.
    
    Here is the CURRENT prompt you must refine:
    ---
    ${currentPrompt}
    ---

    Now, update the entire prompt based on this new request: "${latestUserMessage.parts[0].text}"
    
    Your output must be ONLY the new, complete, and refined prompt in Markdown format, written entirely in ${language}. Do not add any conversational filler or explanations.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptForRefinement,
        config: {
            ...generationConfig,
            safetySettings,
        }
    });
    
    return response.text;
};
