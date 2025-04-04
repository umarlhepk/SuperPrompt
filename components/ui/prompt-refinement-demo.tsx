import React from 'react';
import { PromptRefinement } from './prompt-refinement';

export function PromptRefinementDemo() {
  // Mock function to simulate a refinement request
  const handleRefinementRequest = async (prompt: string): Promise<string> => {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Return a refined prompt based on the input
    if (!prompt || prompt.trim() === '') {
      return 'Generate a responsive landing page with a hero section, features grid, and contact form.';
    }
    
    // Add some improvements to the prompt
    return `${prompt} with detailed step-by-step instructions, including code examples and best practices.`;
  };

  // Handle submission of the final prompt
  const handleSubmit = (finalPrompt: string) => {
    console.log('Final prompt submitted:', finalPrompt);
    // In a real implementation, you would use this prompt for your AI generation
  };

  return (
    <div className="p-4 flex flex-col items-center">
      <h2 className="text-lg font-medium mb-4">Prompt Refinement Demo</h2>
      <p className="text-sm text-muted-foreground mb-4">
        Type a prompt and click the sparkle icon to refine it, or leave it empty for a suggestion.
      </p>
      
      <PromptRefinement
        onRefinementRequest={handleRefinementRequest}
        onSubmit={handleSubmit}
        placeholder="Enter a prompt or leave empty..."
      />
      
      <div className="mt-6 text-xs text-muted-foreground">
        <p>Keyboard shortcuts:</p>
        <ul className="list-disc pl-5 mt-1">
          <li>Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Enter</kbd> to accept a suggestion</li>
          <li>Press <kbd className="px-1 py-0.5 bg-muted rounded text-xs">Esc</kbd> to decline a suggestion</li>
        </ul>
      </div>
    </div>
  );
} 