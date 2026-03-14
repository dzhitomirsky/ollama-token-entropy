import { Request, Response } from 'express';
import { streamChat, listModels } from '../services/ollamaService';
import { ChatRequest } from '../types';

export const handleStreamChat = async (req: Request, res: Response): Promise<void> => {
  try {
    const chatRequest: ChatRequest = req.body;

    // Validate request
    if (!chatRequest.model || !chatRequest.messages || !Array.isArray(chatRequest.messages)) {
      res.status(400).json({
        error: 'Invalid request',
        message: 'model and messages are required'
      });
      return;
    }

    // Set headers for streaming
    res.setHeader('Content-Type', 'application/x-ndjson');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Stream the response
    await streamChat(chatRequest, res);
  } catch (error) {
    console.error('Error in chat controller:', error);
    if (!res.headersSent) {
      res.status(500).json({
        error: 'Internal server error',
        message: 'An error occurred while processing your request'
      });
    }
  }
};

export const getModels = async (req: Request, res: Response): Promise<void> => {
  try {
    const models = await listModels();
    res.json({ models });
  } catch (error) {
    console.error('Error fetching models:', error);
    res.status(503).json({
      error: 'Service unavailable',
      message: 'Failed to fetch models from Ollama'
    });
  }
};

export const healthCheck = (req: Request, res: Response): void => {
  res.json({ status: 'ok' });
};
