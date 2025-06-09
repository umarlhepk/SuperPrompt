import { defineContentScript } from 'wxt/sandbox';
import { createShadowRootUi, ShadowRootContentScriptUi } from 'wxt/client';
import { mountPromptRefinementUI, injectStyles } from '../components/ui/prompt-refinement-shadow-ui';

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  runAt: 'document_end',
  
  async main(ctx) {
    console.log('SuperPrompt Refinement content script loaded');
    
    // Only one instance of the UI should be active at a time
    let activeUI: ShadowRootContentScriptUi<unknown> | null = null;
    
    // Listen for messages from the extension
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'OPEN_PROMPT_REFINEMENT') {
        // Get the selected text or focused input value
        const selectedText = getSelectedText() || '';
        
        // Open the prompt refinement UI
        openPromptRefinementUI(selectedText);
        
        // Acknowledge receipt
        sendResponse({ success: true });
      } else if (message.type === 'CLOSE_PROMPT_REFINEMENT') {
        // Close the UI if it's open
        if (activeUI) {
          activeUI.remove();
          activeUI = null;
        }
        sendResponse({ success: true });
      }
      
      // Return true to indicate we'll respond asynchronously
      return true;
    });
    
    // Create a container for our shadow DOM elements
    const container = document.createElement('div');
    container.id = 'superprompt-container';
    document.body.appendChild(container);
    
    // Create a shadow root for our container
    const shadowRoot = container.attachShadow({ mode: 'open' });
    
    // Inject the base styles into the shadow root
    injectStyles(shadowRoot);
    
    // Function to get selected text from the page
    function getSelectedText(): string | null {
      const selection = window.getSelection();
      if (selection && selection.toString().trim() !== '') {
        return selection.toString();
      }
      
      // Check if there's a focused input element with text
      const activeElement = document.activeElement;
      if (activeElement instanceof HTMLInputElement || 
          activeElement instanceof HTMLTextAreaElement) {
        return activeElement.value;
      } else if (activeElement && activeElement.hasAttribute('contenteditable')) {
        return activeElement.textContent;
      }
      
      return null;
    }
    
    // Function to open the prompt refinement UI
    async function openPromptRefinementUI(initialText: string = '') {
      // Close existing UI if it's open
      if (activeUI) {
        activeUI.remove();
        activeUI = null;
      }
      
      // Create the shadow root UI with configuration
      const ui = await createShadowRootUi(ctx, {
        name: 'superprompt-refinement-ui',
        position: 'overlay',
        anchor: document.body,
        isolateEvents: true,
        
        onMount(container: HTMLElement, shadowRoot: ShadowRoot) {
          // Mark as initialized
          container.setAttribute('data-superprompt-refinement', 'true');
          
          // Inject styles into the shadow root
          injectStyles(shadowRoot);
          
          // Function to handle refinement requests using SuperPrompt Engine
          const handleRefinementRequest = async (prompt: string): Promise<string> => {
            try {
              console.log('Content Script: Using SuperPrompt Engine for refinement:', prompt);
              
              // Send message to background script to use SuperPrompt Engine
              const response = await chrome.runtime.sendMessage({
                type: 'SUPERPROMPT_OPTIMIZE',
                prompt: prompt,
                options: {
                  qualityLevel: 'high',
                  useAdvancedAnalysis: true
                }
              });
              
              if (response && response.success) {
                console.log('Content Script: SuperPrompt optimization successful:', {
                  confidence: response.metadata?.confidenceScore,
                  strategy: response.metadata?.strategy?.name
                });
                return response.optimizedPrompt;
                    } else {
                console.log('Content Script: SuperPrompt optimization failed, using fallback:', response?.error);
                
                // Try the legacy global trigger service as fallback
                const { refineWithGlobalTrigger } = await import('../lib/services/global-trigger-service');
                const fallbackResult = await refineWithGlobalTrigger(prompt);
                return fallbackResult.refinedPrompt;
              }
            } catch (error) {
              console.error('Content Script: Error in SuperPrompt refinement:', error);
              
              // Final fallback to local improvement
              return improveFallbackPrompt(prompt);
            }
          };
          
          // Function to improve prompt locally if API fails
          const improveFallbackPrompt = (prompt: string): string => {
            const trimmedPrompt = prompt.trim();
            let improved = trimmedPrompt;
            
            if (!improved.includes('step by step') && !improved.includes('detailed')) {
              improved += '. Please provide a detailed, step-by-step explanation.';
            }
            
            if (!improved.includes('example') && improved.length > 30) {
              improved += ' Include concrete examples.';
            }
            
            return improved;
          };
          
          // Handle submission of the final prompt
          const handleSubmit = (finalPrompt: string) => {
            console.log('Final prompt submitted:', finalPrompt);
            
            // Send the final prompt to the background script
            chrome.runtime.sendMessage({ 
              type: 'SUBMIT_PROMPT', 
              prompt: finalPrompt 
            });
            
            // Insert the prompt into the active element if it's an input
              insertTextIntoActiveElement(finalPrompt);
            
            // Close the UI after submission
            if (activeUI) {
              activeUI.remove();
              activeUI = null;
            }
          };
          
          // Handle closing the UI
          const handleClose = () => {
            if (activeUI) {
              activeUI.remove();
              activeUI = null;
            }
          };
          
          // Mount the prompt refinement UI
          const cleanup = mountPromptRefinementUI({
            container,
            shadowRoot,
            onClose: handleClose,
            onSubmit: handleSubmit,
            onRefinementRequest: handleRefinementRequest,
            initialValue: initialText
          });
          
          // Return cleanup function
          return () => {
            cleanup();
            container.removeAttribute('data-superprompt-refinement');
            activeUI = null;
          };
        }
      });
      
      // Store reference to active UI and mount it
      activeUI = ui;
      activeUI.mount();
    }
    
    // Function to insert text into the active element
    function insertTextIntoActiveElement(text: string) {
      const activeElement = document.activeElement;
      
      if (activeElement instanceof HTMLInputElement || 
          activeElement instanceof HTMLTextAreaElement) {
        // For input and textarea elements
        activeElement.value = text;
        activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        activeElement.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (activeElement && activeElement.hasAttribute('contenteditable')) {
        // For contenteditable elements
        activeElement.textContent = text;
        activeElement.dispatchEvent(new Event('input', { bubbles: true }));
        activeElement.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        // If no active element, try to find a suitable text input or textarea
        const possibleInputs = document.querySelectorAll('textarea, input[type="text"]');
        if (possibleInputs.length > 0) {
          const firstInput = possibleInputs[0];
          if (firstInput instanceof HTMLInputElement) {
            firstInput.value = text;
            firstInput.dispatchEvent(new Event('input', { bubbles: true }));
            firstInput.dispatchEvent(new Event('change', { bubbles: true }));
            firstInput.focus();
          } else if (firstInput instanceof HTMLTextAreaElement) {
            firstInput.value = text;
            firstInput.dispatchEvent(new Event('input', { bubbles: true }));
            firstInput.dispatchEvent(new Event('change', { bubbles: true }));
            firstInput.focus();
          }
        } else {
          // If no suitable input is found, copy to clipboard as fallback
          copyToClipboard(text);
        }
      }
    }
    
    // Function to copy text to clipboard
    async function copyToClipboard(text: string) {
      try {
        await navigator.clipboard.writeText(text);
        console.log('Text copied to clipboard');
        showFloatingNotification('Enhanced text copied to clipboard');
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
    
    // Function to show a floating notification
    function showFloatingNotification(message: string, duration: number = 3000) {
      const notification = document.createElement('div');
      
      // Style the notification
      Object.assign(notification.style, {
        position: 'fixed',
        bottom: '16px',
        right: '16px',
        backgroundColor: '#333',
        color: 'white',
        padding: '12px 16px',
        borderRadius: '4px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
        zIndex: '2147483647',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        opacity: '0',
        transition: 'opacity 0.2s ease-in-out',
        pointerEvents: 'none',
      });
      
      // Set notification content
      notification.textContent = message;
      
      // Add to DOM
      document.body.appendChild(notification);
      
      // Animate in
      setTimeout(() => {
        notification.style.opacity = '1';
      }, 10);
      
      // Remove after duration
      setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
          if (document.body.contains(notification)) {
            document.body.removeChild(notification);
          }
        }, 200);
      }, duration);
    }
  }
}); 