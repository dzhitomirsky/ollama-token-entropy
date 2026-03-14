import axios from 'axios';
import { Response } from 'express';
import { config } from '../config/environment';
import { ChatRequest } from '../types';

export const streamChat = async (chatRequest: ChatRequest, res: Response): Promise<void> => {
  try {
    const response = await axios.post(
      `${config.ollamaBaseUrl}/api/chat`,
      {
        model: chatRequest.model,
        messages: chatRequest.messages,
        stream: true,
        options: chatRequest.options,
        // Forward logprobs parameters to Ollama
        ...(chatRequest.logprobs !== undefined && { logprobs: chatRequest.logprobs }),
        ...(chatRequest.top_logprobs !== undefined && { top_logprobs: chatRequest.top_logprobs })
      },
      {
        responseType: 'stream',
        timeout: 300000  // 5 minute timeout
      }
    );

    // Forward the streaming response
    response.data.on('data', (chunk: Buffer) => {
      res.write(chunk);
    });

    response.data.on('end', () => {
      res.end();
    });

    response.data.on('error', (error: Error) => {
      console.error('Stream error:', error);
      res.end();
    });
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Ollama API error:', error.message);
      if (error.response) {
        res.status(error.response.status).json({
          error: 'Ollama API error',
          message: error.message
        });
      } else {
        res.status(503).json({
          error: 'Service unavailable',
          message: 'Cannot connect to Ollama service'
        });
      }
    } else {
      console.error('Unexpected error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'An unexpected error occurred'
      });
    }
  }
};

export const listModels = async (): Promise<string[]> => {
  try {
    const response = await axios.get(`${config.ollamaBaseUrl}/api/tags`);
    return response.data.models.map((model: any) => model.name);
  } catch (error) {
    console.error('Error fetching models:', error);
    throw new Error('Failed to fetch models from Ollama');
  }
};
