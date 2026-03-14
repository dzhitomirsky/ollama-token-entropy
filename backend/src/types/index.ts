export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface TokenLogProb {
  token: string;
  logprob: number;
  top_logprobs: Array<{
    token: string;
    logprob: number;
  }>;
}

export interface ChatRequest {
  model: string;
  messages: Message[];
  stream: boolean;
  options?: {
    temperature?: number;
    top_p?: number;
    num_ctx?: number;
    num_predict?: number;
  };
  // Request logprobs and top_logprobs
  logprobs?: boolean;
  top_logprobs?: number;  // Number of top alternative tokens to return
}

export interface OllamaStreamChunk {
  model: string;
  message: {
    role: string;
    content: string;
  };
  done: boolean;
  // Token-level logprobs (when requested)
  logprobs?: {
    content: TokenLogProb[];
  };
}
