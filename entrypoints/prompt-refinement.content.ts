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
    let floatingButton: HTMLElement | null = null;
    
    // Track the current active element that has text
    let currentTextElement: HTMLElement | null = null;
    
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
    
    // Create and show the floating button when text inputs are focused
    function setupInputTracking() {
      // Add handlers for focus events on text inputs
      document.addEventListener('focusin', handleFocusIn);
      document.addEventListener('focusout', handleFocusOut);
      document.addEventListener('input', handleInput);
      
      // Check for any already focused elements when the script loads
      if (document.activeElement && isTextInputElement(document.activeElement)) {
        showFloatingButtonNear(document.activeElement as HTMLElement);
      }
    }
    
    // Check if an element is a text input element
    function isTextInputElement(element: Element): boolean {
      if (element instanceof HTMLInputElement) {
        return element.type === 'text' || element.type === 'search' || element.type === 'email' || element.type === 'url';
      }
      
      return element instanceof HTMLTextAreaElement || 
             (element.hasAttribute('contenteditable') && element.getAttribute('contenteditable') !== 'false');
    }
    
    // Handle focus in events
    function handleFocusIn(e: FocusEvent) {
      const target = e.target as HTMLElement;
      if (isTextInputElement(target)) {
        showFloatingButtonNear(target);
      }
    }
    
    // Handle focus out events
    function handleFocusOut(e: FocusEvent) {
      // Small delay to check if the new active element is also a text input
      setTimeout(() => {
        if (!document.activeElement || !isTextInputElement(document.activeElement)) {
          removeFloatingButton();
        }
      }, 200);
    }
    
    // Handle input events to show/hide the button based on content
    function handleInput(e: Event) {
      const target = e.target as HTMLElement;
      if (isTextInputElement(target)) {
        const text = getElementText(target);
        // Only show the button if there's some text to enhance
        if (text && text.trim().length > 0) {
          showFloatingButtonNear(target);
        } else {
          removeFloatingButton();
        }
      }
    }
    
    // Get text from an element
    function getElementText(element: HTMLElement): string {
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        return element.value;
      } else if (element.hasAttribute('contenteditable')) {
        return element.textContent || '';
      }
      return '';
    }
    
    // Show the floating button near a text element
    function showFloatingButtonNear(element: HTMLElement) {
      // Store reference to current text element
      currentTextElement = element;
      
      // If the button already exists, just reposition it
      if (floatingButton) {
        positionFloatingButton(element);
        return;
      }
      
      // Create the floating button
      floatingButton = document.createElement('div');
      floatingButton.className = 'float-button';
      floatingButton.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
        </svg>
      `;
      
      // Position it near the element
      positionFloatingButton(element);
      
      // Add click handler to open the prompt refinement UI
      floatingButton.addEventListener('click', () => {
        const text = getElementText(element);
        if (text) {
          openPromptRefinementUI(text);
        }
      });
      
      // Add it to the shadow DOM
      shadowRoot.appendChild(floatingButton);
    }
    
    // Position the floating button relative to the text element
    function positionFloatingButton(element: HTMLElement) {
      if (!floatingButton) return;
      
      // Get the position of the element
      const rect = element.getBoundingClientRect();
      const buttonSize = 40; // Size of the button in pixels
      
      // Position it at the end of the element
      floatingButton.style.position = 'fixed';
      floatingButton.style.zIndex = '2147483645';
      
      // Try to position it at the top right of the input field
      floatingButton.style.top = `${rect.top - buttonSize/2}px`;
      floatingButton.style.left = `${rect.right + 10}px`;
      
      // Check if it's going off-screen horizontally
      const viewportWidth = window.innerWidth;
      if (rect.right + 10 + buttonSize > viewportWidth) {
        // Position it at the top left instead
        floatingButton.style.left = `${rect.left - buttonSize - 10}px`;
      }
    }
    
    // Remove the floating button
    function removeFloatingButton() {
      if (floatingButton && shadowRoot.contains(floatingButton)) {
        shadowRoot.removeChild(floatingButton);
        floatingButton = null;
        currentTextElement = null;
      }
    }
    
    // Handle window resize to reposition the floating button
    window.addEventListener('resize', () => {
      if (floatingButton && currentTextElement) {
        positionFloatingButton(currentTextElement);
      }
    });
    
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
          
          // Function to handle refinement requests
          const handleRefinementRequest = async (prompt: string): Promise<string> => {
            try {
              // Send message to background script to get refinement
              return new Promise((resolve, reject) => {
                chrome.runtime.sendMessage(
                  { 
                    type: 'REFINE_PROMPT', 
                    prompt 
                  }, 
                  (response) => {
                    if (chrome.runtime.lastError) {
                      console.error('Error in refinement request:', chrome.runtime.lastError);
                      reject(chrome.runtime.lastError);
                      return;
                    }
                    
                    if (response && response.refinedPrompt) {
                      resolve(response.refinedPrompt);
                    } else {
                      // Fallback with improved suggestions
                      const improvedPrompt = improveFallbackPrompt(prompt);
                      resolve(improvedPrompt);
                    }
                  }
                );
              });
            } catch (error) {
              console.error('Error in refinement request:', error);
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
            if (currentTextElement) {
              insertTextIntoElement(currentTextElement, finalPrompt);
            } else {
              insertTextIntoActiveElement(finalPrompt);
            }
            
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
    
    // Insert text into a specific element
    function insertTextIntoElement(element: HTMLElement, text: string) {
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        element.value = text;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (element.hasAttribute('contenteditable')) {
        element.textContent = text;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        element.dispatchEvent(new Event('change', { bubbles: true }));
      }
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

    // Initialize the input tracking
    setupInputTracking();
  }
}); 