export interface TokenLogProb {
  token: string;
  logprob: number;
  top_logprobs: Array<{
    token: string;
    logprob: number;
  }>;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thinking?: string;
  timestamp: number;
  // Token-level logprobs for assistant messages
  logprobs?: TokenLogProb[];
}

export interface ChatOptions {
  temperature: number;
  top_p: number;
  num_ctx?: number;
  num_predict?: number;
}

export interface ChatRequest {
  model: string;
  messages: Omit<Message, 'id' | 'timestamp' | 'logprobs'>[];
  stream: boolean;
  options?: ChatOptions;
  logprobs?: boolean;
  top_logprobs?: number;
}

export interface OllamaStreamChunk {
  model: string;
  message: {
    role: string;
    content: string;
    thinking?: string;
  };
  done: boolean;
  // Ollama returns logprobs as array directly, but some docs show nested format
  logprobs?: TokenLogProb[] | { content: TokenLogProb[] };
}
