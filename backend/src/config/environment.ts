export const config = {
  port: process.env.PORT || 3001,
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL || 'http://ollama:11434',
  nodeEnv: process.env.NODE_ENV || 'development'
};
