/**
 * Example: Secure AI Chat Component
 * 
 * Demonstrates complete integration of:
 * - Authentication
 * - Secure Portkey API access
 * - Real-time usage tracking
 * - Streaming responses
 * - Quota enforcement
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../lib/useAuth';
import { usePortkeySecure } from '../lib/hooks/usePortkeySecure';

export function SecureAIChatExample() {
  const { user, isAuthenticated, signIn, signOut } = useAuth();
  const {
    streamChat,
    response,
    isLoading,
    error,
    usageStats,
    hasQuota,
    clearResponse,
    clearError,
    refreshUsage,
    setProvider,
  } = usePortkeySecure();

  const [input, setInput] = useState('');
  const [provider, setProviderState] = useState<'openai' | 'anthropic' | 'google'>('openai');
  const [model, setModel] = useState('gpt-4o-mini');
  const responseRef = useRef<HTMLDivElement>(null);

  // Auto-scroll as response streams in
  useEffect(() => {
    if (responseRef.current) {
      responseRef.current.scrollTop = responseRef.current.scrollHeight;
    }
  }, [response]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim()) return;
    if (!hasQuota) {
      alert('You have reached your usage limit. Please upgrade your plan.');
      return;
    }

    const userInput = input;
    setInput('');
    clearResponse();
    clearError();

    try {
      await streamChat({
        model,
        messages: [
          { role: 'system', content: 'You are a helpful AI assistant.' },
          { role: 'user', content: userInput },
        ],
        temperature: 0.7,
        maxTokens: 1000,
      });
    } catch (err) {
      console.error('Chat error:', err);
    }
  };

  const handleProviderChange = (newProvider: 'openai' | 'anthropic' | 'google') => {
    setProviderState(newProvider);
    setProvider(newProvider);
    
    // Update default model based on provider
    switch (newProvider) {
      case 'openai':
        setModel('gpt-4o-mini');
        break;
      case 'anthropic':
        setModel('claude-3-sonnet-20240229');
        break;
      case 'google':
        setModel('gemini-pro');
        break;
    }
  };

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-lg text-center">
          <h1 className="text-2xl font-bold mb-4">Secure AI Chat</h1>
          <p className="text-gray-600 mb-6">
            Sign in to start chatting with AI models securely
          </p>
          <button
            onClick={signIn}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">Secure AI Chat</h1>
            <p className="text-sm text-gray-600">
              Welcome, {user?.full_name || user?.email}
            </p>
          </div>
          
          {/* Usage Stats */}
          {usageStats && (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium">
                  {usageStats.planName} Plan
                </div>
                <div className="text-xs text-gray-600">
                  {usageStats.remaining} / {usageStats.limit} remaining
                </div>
              </div>
              
              {/* Usage Bar */}
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    usageStats.percentUsed > 80
                      ? 'bg-red-500'
                      : usageStats.percentUsed > 50
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${usageStats.percentUsed}%` }}
                />
              </div>
              
              <button
                onClick={refreshUsage}
                className="text-sm text-blue-600 hover:underline"
              >
                Refresh
              </button>
            </div>
          )}
          
          <button
            onClick={signOut}
            className="px-4 py-2 text-sm text-gray-700 hover:text-gray-900"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* Controls */}
      <div className="bg-white border-b px-4 py-2 flex items-center gap-4">
        {/* Provider Selection */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Provider:</label>
          <select
            value={provider}
            onChange={(e) => handleProviderChange(e.target.value as any)}
            disabled={isLoading}
            className="px-3 py-1 border rounded-md text-sm"
          >
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
            <option value="google">Google</option>
          </select>
        </div>

        {/* Model Selection */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">Model:</label>
          <input
            type="text"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={isLoading}
            className="px-3 py-1 border rounded-md text-sm w-48"
          />
        </div>

        {/* Quota Warning */}
        {!hasQuota && (
          <div className="text-sm text-red-600 font-medium">
            ⚠️ Quota limit reached
          </div>
        )}
      </div>

      {/* Chat Response */}
      <div
        ref={responseRef}
        className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full"
      >
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 text-red-800">
              <svg
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-medium">Error: {error}</span>
            </div>
            <button
              onClick={clearError}
              className="mt-2 text-sm text-red-600 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {response && (
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <div className="prose max-w-none">
              <div className="whitespace-pre-wrap">{response}</div>
            </div>
            
            {isLoading && (
              <div className="mt-4 flex items-center gap-2 text-sm text-gray-600">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
                <span>Streaming...</span>
              </div>
            )}
          </div>
        )}

        {!response && !error && !isLoading && (
          <div className="text-center text-gray-500 mt-20">
            <svg
              className="w-16 h-16 mx-auto mb-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
            <p>Start a conversation by typing a message below</p>
          </div>
        )}
      </div>

      {/* Input Form */}
      <div className="bg-white border-t p-4">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                hasQuota
                  ? 'Type your message...'
                  : 'Quota limit reached - please upgrade'
              }
              disabled={isLoading || !hasQuota}
              className="flex-1 px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={isLoading || !hasQuota || !input.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                  <span>Sending...</span>
                </div>
              ) : (
                'Send'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SecureAIChatExample;

