import React from 'react';
import { createRoot } from 'react-dom/client';
import { PromptRefinement } from './prompt-refinement';

interface PromptRefinementShadowUIProps {
  container: HTMLElement;
  shadowRoot: ShadowRoot;
  onClose: () => void;
  onSubmit?: (prompt: string) => void;
  onRefinementRequest?: (prompt: string) => Promise<string>;
  initialValue?: string;
}

export function mountPromptRefinementUI({
  container,
  shadowRoot,
  onClose,
  onSubmit,
  onRefinementRequest,
  initialValue = '',
}: PromptRefinementShadowUIProps) {
  // Create a container for the React component
  const reactContainer = document.createElement('div');
  reactContainer.className = 'superprompt-refinement-container';
  
  // Position the UI near the active element if possible
  const activeElement = document.activeElement;
  if (activeElement && activeElement.getBoundingClientRect) {
    const rect = activeElement.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    // Set initial position styles
    Object.assign(reactContainer.style, {
      position: 'fixed',
      zIndex: '2147483646',
    });
    
    // Position below and to the right of the active element if possible
    if (rect.bottom + 10 + 300 < viewportHeight) {
      // Position below
      reactContainer.style.top = `${rect.bottom + 10}px`;
    } else {
      // Position above
      reactContainer.style.bottom = `${viewportHeight - rect.top + 10}px`;
    }
    
    if (rect.left + 350 < viewportWidth) {
      // Position aligned with left edge
      reactContainer.style.left = `${rect.left}px`;
    } else {
      // Position to the left if it would go off screen
      reactContainer.style.right = '20px';
    }
  } else {
    // Fallback positioning in the center
    Object.assign(reactContainer.style, {
      position: 'fixed',
      top: '40%',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: '2147483646',
    });
  }
  
  // Add the container to the DOM
  container.appendChild(reactContainer);
  
  // Create a React root and render the component
  const root = createRoot(reactContainer);
  
  // Render the component
  root.render(
    <PromptRefinement
      onSubmit={onSubmit}
      onRefinementRequest={onRefinementRequest}
      initialValue={initialValue}
      placeholder="Working on your text..."
      onClose={onClose}
    />
  );
  
  // Return a cleanup function
  return () => {
    root.unmount();
    if (container.contains(reactContainer)) {
      container.removeChild(reactContainer);
    }
  };
}

// Function to inject the required styles into the shadow root
export function injectStyles(shadowRoot: ShadowRoot) {
  const style = document.createElement('style');
  
  // Add base styles
  style.textContent = `
    /* Base styles */
    :host {
      all: initial;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color-scheme: light dark;
      font-size: 14px;
      line-height: 1.5;
    }
    
    /* Variable definitions for theming - light mode default */
    .superprompt-refinement-container, .superprompt-refinement-container * {
      --background: 0 0% 100%;
      --foreground: 222.2 84% 4.9%;
      --card: 0 0% 100%;
      --card-foreground: 222.2 84% 4.9%;
      --primary: 221.2 83.2% 53.3%;
      --primary-foreground: 210 40% 98%;
      --secondary: 210 40% 96.1%;
      --secondary-foreground: 222.2 47.4% 11.2%;
      --muted: 210 40% 96.1%;
      --muted-foreground: 215.4 16.3% 46.9%;
      --accent: 210 40% 96.1%;
      --accent-foreground: 222.2 47.4% 11.2%;
      --destructive: 0 84.2% 60.2%;
      --destructive-foreground: 210 40% 98%;
      --border: 214.3 31.8% 91.4%;
      --input: 214.3 31.8% 91.4%;
      --ring: 221.2 83.2% 53.3%;
      --radius: 0.5rem;
    }
    
    /* Container styles */
    .superprompt-refinement-container {
      width: 350px;
      background-color: hsl(var(--background));
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      animation: appear 0.2s ease-out;
      color: hsl(var(--foreground));
      border: 1px solid hsl(var(--border));
    }
    
    /* Animation styles */
    @keyframes appear {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    
    /* Form elements styling */
    textarea {
      background-color: transparent;
      border: 1px solid hsl(var(--border));
      border-radius: var(--radius);
      padding: 12px;
      color: hsl(var(--foreground));
      font-size: 14px;
      line-height: 1.5;
      width: 100%;
      outline: none;
      resize: none;
      min-height: 100px;
    }
    
    textarea:focus {
      border-color: hsl(var(--ring));
      box-shadow: 0 0 0 2px hsla(var(--ring), 0.2);
    }
    
    button {
      cursor: pointer;
      border-radius: var(--radius);
      font-weight: 500;
      font-size: 14px;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0 16px;
      height: 36px;
    }
    
    /* Primary button */
    button.primary {
      background-color: hsl(var(--primary));
      color: hsl(var(--primary-foreground));
      border: none;
    }
    
    button.primary:hover {
      filter: brightness(1.1);
    }
    
    /* Secondary button */
    button.secondary {
      background-color: hsl(var(--secondary));
      color: hsl(var(--secondary-foreground));
      border: none;
    }
    
    button.secondary:hover {
      filter: brightness(0.95);
    }
    
    /* Ghost button */
    button.ghost {
      background-color: transparent;
      border: none;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    button.ghost:hover {
      background-color: hsla(var(--muted), 0.8);
      border-radius: 50%;
    }
    
    /* Float button - Grammarly style */
    .float-button {
      position: absolute;
      background-color: hsl(var(--primary));
      color: white;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      transition: all 0.2s ease;
      z-index: 2147483646;
    }
    
    .float-button:hover {
      transform: scale(1.05);
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
    }
    
    /* Dark mode support */
    @media (prefers-color-scheme: dark) {
      .superprompt-refinement-container, .superprompt-refinement-container * {
        --background: 222.2 84% 4.9%;
        --foreground: 210 40% 98%;
        --card: 222.2 84% 4.9%;
        --card-foreground: 210 40% 98%;
        --popover: 222.2 84% 4.9%;
        --popover-foreground: 210 40% 98%;
        --primary: 217.2 91.2% 59.8%;
        --primary-foreground: 222.2 47.4% 11.2%;
        --secondary: 217.2 32.6% 17.5%;
        --secondary-foreground: 210 40% 98%;
        --muted: 217.2 32.6% 17.5%;
        --muted-foreground: 215 20.2% 65.1%;
        --accent: 217.2 32.6% 17.5%;
        --accent-foreground: 210 40% 98%;
        --destructive: 0 62.8% 30.6%;
        --destructive-foreground: 210 40% 98%;
        --border: 217.2 32.6% 17.5%;
        --input: 217.2 32.6% 17.5%;
        --ring: 224.3 76.3% 48%;
      }
    }
    
    /* Utility classes */
    .flex { display: flex; }
    .flex-col { flex-direction: column; }
    .items-center { align-items: center; }
    .justify-between { justify-content: space-between; }
    .justify-end { justify-content: flex-end; }
    .gap-2 { gap: 8px; }
    .gap-3 { gap: 12px; }
    .gap-4 { gap: 16px; }
    .p-3 { padding: 12px; }
    .p-4 { padding: 16px; }
    .py-2 { padding-top: 8px; padding-bottom: 8px; }
    .py-3 { padding-top: 12px; padding-bottom: 12px; }
    .px-3 { padding-left: 12px; padding-right: 12px; }
    .px-4 { padding-left: 16px; padding-right: 16px; }
    .rounded-lg { border-radius: 8px; }
    .border-t { border-top: 1px solid; }
    .border-b { border-bottom: 1px solid; }
    .border-border { border-color: hsl(var(--border)); }
    .bg-muted { background-color: hsl(var(--muted)); }
    .text-sm { font-size: 14px; }
    .text-base { font-size: 16px; }
    .font-medium { font-weight: 500; }
    .w-full { width: 100%; }
    .ml-2 { margin-left: 8px; }
    .mt-2 { margin-top: 8px; }
    .mb-1 { margin-bottom: 4px; }
  `;
  
  shadowRoot.appendChild(style);
} 