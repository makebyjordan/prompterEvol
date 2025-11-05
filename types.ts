
export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

export interface GroundingSource {
    uri: string;
    title: string;
}

export interface PromptHistoryItem {
    id: number;
    title: string;
    prompt: string;
}
