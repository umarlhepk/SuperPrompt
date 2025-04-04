import React from 'react';
import { createRoot } from 'react-dom/client';
import { PromptRefinementDemo } from './components/ui/prompt-refinement-demo';

// Create a container for the demo
const container = document.createElement('div');
container.className = 'demo-container';
document.body.appendChild(container);

// Add some basic styles
const style = document.createElement('style');
style.textContent = `
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    margin: 0;
    padding: 0;
    background-color: #f5f5f5;
    color: #333;
  }
  
  .demo-container {
    max-width: 800px;
    margin: 40px auto;
    padding: 20px;
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }
  
  h1 {
    margin-top: 0;
    color: #2563eb;
  }
`;
document.head.appendChild(style);

// Create a root and render the demo
const root = createRoot(container);
root.render(
  <div>
    <h1>SuperPrompt Demo</h1>
    <p>
      This page demonstrates the GitHub Copilot-inspired prompt refinement interface
      for the SuperPrompt Chrome extension.
    </p>
    
    <PromptRefinementDemo />
  </div>
);

