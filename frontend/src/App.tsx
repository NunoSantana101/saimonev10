import React, { useState, useEffect } from 'react';
import Chat from './Chat';
import { apiService } from './api';
import './App.css';

const THREAD_ID_KEY = 'openai_thread_id';

function App() {
  const [threadId, setThreadId] = useState<string | null>(null);

  useEffect(() => {
    // Load thread ID from localStorage on mount
    const savedThreadId = localStorage.getItem(THREAD_ID_KEY);
    if (savedThreadId) {
      setThreadId(savedThreadId);
    }
  }, []);

  const handleThreadIdChange = (newThreadId: string) => {
    setThreadId(newThreadId);
    localStorage.setItem(THREAD_ID_KEY, newThreadId);
  };

  const handleNewConversation = async () => {
    try {
      const response = await apiService.createThread();
      setThreadId(response.thread_id);
      localStorage.setItem(THREAD_ID_KEY, response.thread_id);
    } catch (error) {
      console.error('Error creating new thread:', error);
      // If creation fails, just clear the thread ID and let it be created on first message
      setThreadId(null);
      localStorage.removeItem(THREAD_ID_KEY);
    }
  };

  const handleClearConversation = () => {
    if (window.confirm('Are you sure you want to start a new conversation?')) {
      setThreadId(null);
      localStorage.removeItem(THREAD_ID_KEY);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>OpenAI Agent Chat</h1>
          <div className="header-actions">
            {threadId && (
              <div className="thread-info">
                Thread: {threadId.substring(0, 12)}...
              </div>
            )}
            <button onClick={handleNewConversation} className="header-button">
              New Thread
            </button>
            {threadId && (
              <button onClick={handleClearConversation} className="header-button secondary">
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">
        <Chat threadId={threadId} onThreadIdChange={handleThreadIdChange} />
      </main>

      <footer className="app-footer">
        <p>Powered by OpenAI Assistants API</p>
      </footer>
    </div>
  );
}

export default App;
