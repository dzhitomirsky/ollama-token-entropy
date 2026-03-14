import { useState } from 'react';
import { useChat } from './hooks/useChat';
import { ModelSelector } from './components/Chat/ModelSelector';
import { MessageList } from './components/Chat/MessageList';
import { ChatInput } from './components/Chat/ChatInput';
import { ParameterControls } from './components/Controls/ParameterControls';
import { TokenEntropyChart } from './components/Visualization/TokenEntropyChart';
import { LogProbsTable } from './components/Visualization/LogProbsTable';
import type { Message } from './types/chat';
import './styles/globals.css';

function App() {
  const {
    messages,
    isLoading,
    error,
    currentModel,
    setCurrentModel,
    options,
    updateOptions,
    topLogProbsCount,
    setTopLogProbsCount,
    sendMessage,
    getModels,
  } = useChat();

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const handleToggleEntropyAnalysis = (message: Message) => {
    if (message.logprobs && message.logprobs.length > 0) {
      if (selectedMessage?.id === message.id) {
        // Toggle off if same message
        setSelectedMessage(null);
      } else {
        // Select new message
        setSelectedMessage(message);
      }
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Ollama Chat with Token Entropy Analysis</h1>
        <div className="header-controls">
          <ModelSelector
            models={[currentModel]}
            selected={currentModel}
            onChange={setCurrentModel}
            getModels={getModels}
          />
          <ParameterControls
            options={options}
            onChange={updateOptions}
            topLogProbsCount={topLogProbsCount}
            onTopLogProbsCountChange={setTopLogProbsCount}
          />
        </div>
      </header>

      <div className="main-content">
        <div className="chat-container">
          {error && <div className="error-message">Error: {error}</div>}
          <MessageList
            messages={messages}
            selectedMessageId={selectedMessage?.id}
            onToggleEntropyAnalysis={handleToggleEntropyAnalysis}
            isLoading={isLoading}
          />
          <ChatInput onSend={sendMessage} isLoading={isLoading} />
        </div>

        {selectedMessage && selectedMessage.logprobs && (
          <div className="sidebar">
            <div className="sidebar-header">
              <h2>Token Analysis</h2>
            </div>
            <div className="sidebar-content">
              <TokenEntropyChart logprobs={selectedMessage.logprobs} />
              <LogProbsTable logprobs={selectedMessage.logprobs} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
