import { useState } from 'react';
import type { Message, ChatOptions, OllamaStreamChunk, TokenLogProb } from '../types/chat';
import { sendMessage, getModels } from '../services/api';

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentModel, setCurrentModel] = useState('qwen3.5:9b');
  const [options, setOptions] = useState<ChatOptions>({
    temperature: 0.7,
    top_p: 0.9,
  });
  const [enableLogProbs, setEnableLogProbs] = useState(false);
  const [topLogProbsCount, setTopLogProbsCount] = useState(5);

  const sendChatMessage = async (content: string) => {
    if (!content.trim()) return;

    setError(null);
    setIsLoading(true);

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Create assistant message placeholder
    const assistantMessageId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      logprobs: enableLogProbs ? [] : undefined,
    };

    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const reader = await sendMessage({
        model: currentModel,
        messages: [...messages, userMessage].map(({ role, content }) => ({
          role,
          content,
        })),
        stream: true,
        options,
        logprobs: enableLogProbs,
        top_logprobs: enableLogProbs ? topLogProbsCount : undefined,
      });

      const decoder = new TextDecoder();
      let buffer = '';
      const collectedLogProbs: TokenLogProb[] = [];

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        // Decode chunk and add to buffer
        buffer += decoder.decode(value, { stream: true });

        // Process complete lines (JSONL format)
        const lines = buffer.split('\n');
        buffer = lines.pop() || ''; // Keep incomplete line in buffer

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const chunk: OllamaStreamChunk = JSON.parse(line);

            // Append content
            if (chunk.message?.content) {
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessageId
                    ? { ...msg, content: msg.content + chunk.message.content }
                    : msg
                )
              );
            }

            // Collect logprobs
            if (enableLogProbs && chunk.logprobs?.content) {
              collectedLogProbs.push(...chunk.logprobs.content);
            }

            // Handle completion
            if (chunk.done) {
              if (enableLogProbs && collectedLogProbs.length > 0) {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantMessageId
                      ? { ...msg, logprobs: collectedLogProbs }
                      : msg
                  )
                );
              }
              setIsLoading(false);
            }
          } catch (parseError) {
            console.error('Error parsing chunk:', parseError, line);
          }
        }
      }
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsLoading(false);
    }
  };

  const updateOptions = (newOptions: Partial<ChatOptions>) => {
    setOptions((prev) => ({ ...prev, ...newOptions }));
  };

  return {
    messages,
    isLoading,
    error,
    currentModel,
    setCurrentModel,
    options,
    updateOptions,
    enableLogProbs,
    setEnableLogProbs,
    topLogProbsCount,
    setTopLogProbsCount,
    sendMessage: sendChatMessage,
    getModels,
  };
};
