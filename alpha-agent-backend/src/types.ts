export interface RunRequest {
  prompt: string;
  tool: 'web-search' | 'calculator';
}

export interface RunResponse {
  success: boolean;
  result?: string;
  error?: string;
  timestamp?: string;
}

export interface SearchResult {
  title: string;
  link: string;
  snippet?: string;
}

export interface AgentRun {
  id?: number;
  timestamp: Date;
  prompt: string;
  tool: string;
  tokens_used: number;
  response: string;
  user_id?: string;
}

