import type { ChatRequest } from '../types/chat';

export const sendMessage = async (request: ChatRequest): Promise<ReadableStreamDefaultReader<Uint8Array>> => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  if (!response.body) {
    throw new Error('No response body');
  }

  return response.body.getReader();
};

export const getModels = async (): Promise<string[]> => {
  const response = await fetch('/api/models');

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.models || [];
};
