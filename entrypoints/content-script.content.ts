import { defineContentScript } from 'wxt/sandbox';
import { createShadowRootUi } from 'wxt/client';
import { useTriggerStore } from '../lib/store/useTriggerStore';
import './content-script.content/style.css';

export default defineContentScript({
  matches: ['<all_urls>'],
  cssInjectionMode: 'ui',
  runAt: 'document_end',
  
  async main(ctx) {
    console.log('SuperPrompt enhanced content script loaded');
    
    let isEnabled = false;
    // Get the trigger store state
    const triggerStore = useTriggerStore.getState();
    
    // Check if the current site is enabled
    chrome.runtime.sendMessage({ type: 'CHECK_PLATFORM_STATUS' }, (response) => {
      if (response) {
        isEnabled = response.enabled || false;
        console.log('Current site is ' + (isEnabled ? 'enabled' : 'disabled') + ' for SuperPrompt');
        
        if (isEnabled) {
          // Only initialize one global trigger that stays fixed on the window border
          initializeGlobalTrigger();
        }
      }
    });
    
    // Listen for platform status updates
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'PLATFORM_STATUS_UPDATE') {
        isEnabled = message.enabled;
        console.log('Platform status updated: ' + (isEnabled ? 'enabled' : 'disabled'));
        
        if (isEnabled) {
          initializeGlobalTrigger();
        } else {
          disableTrigger();
        }
      }
    });
    
    // Create a single global trigger instead of one per input
    async function initializeGlobalTrigger() {
      // Skip if already initialized
      if (document.querySelector('[data-superprompt-trigger="true"]')) {
        return;
      }
      
      // Mark as initialized
      document.body.setAttribute('data-superprompt-trigger', 'true');
      
      // Create the shadow root UI
      const ui = await createShadowRootUi(ctx, {
        name: 'superprompt-trigger-ui',
        position: 'overlay',
        anchor: document.body,
        isolateEvents: false,
        
        onMount(container: HTMLElement, shadowRoot: ShadowRoot) {
          // Create border indicators
          const leftBorderIndicator = document.createElement('div');
          leftBorderIndicator.className = 'superprompt-border-indicator left';
          
          const rightBorderIndicator = document.createElement('div');
          rightBorderIndicator.className = 'superprompt-border-indicator right';
          
          // Create trigger container
          const triggerContainer = document.createElement('div');
          triggerContainer.className = 'superprompt-trigger-container';
          
          // Get position from store - default to right
          const position = triggerStore.getPosition('') || 'right';
          
          // Create the trigger icon
          const triggerIcon = document.createElement('div');
          triggerIcon.className = 'superprompt-trigger-icon';
          
          // Add the icon image
          const iconImg = document.createElement('img');
          iconImg.src = chrome.runtime.getURL('icon.png');
          iconImg.alt = 'SuperPrompt';
          
          // Add the grip-vertical icon from Lucide
          const gripIcon = document.createElement('div');
          gripIcon.className = 'superprompt-grip-icon';
          gripIcon.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-grip-vertical">
              <circle cx="9" cy="12" r="1"/>
              <circle cx="9" cy="5" r="1"/>
              <circle cx="9" cy="19" r="1"/>
              <circle cx="15" cy="12" r="1"/>
              <circle cx="15" cy="5" r="1"/>
              <circle cx="15" cy="19" r="1"/>
            </svg>
          `;
          
          // Assemble the UI
          triggerIcon.appendChild(iconImg);
          triggerIcon.appendChild(gripIcon);
          triggerContainer.appendChild(triggerIcon);
          container.appendChild(leftBorderIndicator);
          container.appendChild(rightBorderIndicator);
          container.appendChild(triggerContainer);
          
          // Set initial position
          updatePosition(triggerContainer, position);
          
          // Setup drag functionality for the trigger
          const leftIndicator = shadowRoot.querySelector('.superprompt-border-indicator.left') as HTMLElement;
          const rightIndicator = shadowRoot.querySelector('.superprompt-border-indicator.right') as HTMLElement;
          
          let cleanupDrag: (() => void) | undefined;
          if (triggerIcon && triggerContainer && rightIndicator) {
            console.log('Setting up draggable behavior');
            // We pass leftIndicator even though we won't use it
            cleanupDrag = setupDraggable(triggerIcon, triggerContainer, leftIndicator, rightIndicator);
          }
          
          // Setup click handler
          const handleClick = (e: MouseEvent) => {
            // Don't trigger if click is on the grip icon
            if (e.target && (e.target as Element).closest('.superprompt-grip-icon')) {
              console.log('Click on grip icon, ignoring');
              return;
            }
            
            // Don't trigger click during drag
            if (triggerIcon.classList.contains('dragging')) {
              console.log('Icon is being dragged, ignoring click');
              return;
            }
            
            console.log('Click handler activated');
            
            // Visual feedback for click
            triggerIcon.classList.add('clicked');
            setTimeout(() => triggerIcon.classList.remove('clicked'), 200);
            
            // Find currently focused input element and select text
            const focusedElement = getFocusedInput();
            if (focusedElement) {
              console.log('Selecting text in focused element:', focusedElement);
              selectAllText(focusedElement);
            } else {
              console.log('No focused input element found');
            }
            
            // Trigger the prompt refinement UI
            // Get selected text or text from focused element
            let initialText = '';
            const selection = window.getSelection();
            if (selection && selection.toString().trim() !== '') {
              initialText = selection.toString();
            } else if (focusedElement) {
              if (focusedElement instanceof HTMLInputElement || 
                  focusedElement instanceof HTMLTextAreaElement) {
                initialText = focusedElement.value;
              } else if (focusedElement.hasAttribute('contenteditable')) {
                initialText = focusedElement.textContent || '';
              }
            }
            
            // Open the prompt refinement UI by sending a message to the prompt-refinement content script
            chrome.runtime.sendMessage({ 
              type: 'OPEN_PROMPT_REFINEMENT',
              initialText
            });
            
            // Prevent event propagation
            e.stopPropagation();
          };
          
          triggerIcon.addEventListener('click', handleClick);
          
          // Update position on window resize
          const handleResize = () => {
            updatePosition(triggerContainer, triggerStore.getPosition('') || 'right');
          };
          
          window.addEventListener('resize', handleResize);
          
          // Return cleanup function
          return () => {
            if (cleanupDrag) cleanupDrag();
            triggerIcon.removeEventListener('click', handleClick);
            window.removeEventListener('resize', handleResize);
          };
        }
      });
      
      // Mount the UI
      ui.mount();
    }
    
    // Update trigger position
    function updatePosition(triggerContainer: HTMLElement, position: string) {
      // Reset all position properties
      triggerContainer.style.transform = 'none';
      
      // Always position on the right
      triggerContainer.style.right = '15px';
      triggerContainer.style.left = 'auto';
      
      // Load saved vertical position if it exists
      const savedTop = localStorage.getItem('superprompt-trigger-top');
      if (savedTop) {
        console.log(`Loaded vertical position: ${savedTop}`);
        triggerContainer.style.top = savedTop;
      } else {
        // Default vertical position (middle of screen)
        triggerContainer.style.top = '50%';
        triggerContainer.style.transform = 'translateY(-50%)';
      }
    }
    
    // Setup draggable functionality
    function setupDraggable(
      triggerIcon: HTMLElement,
      triggerContainer: HTMLElement,
      leftIndicator: HTMLElement | null,
      rightIndicator: HTMLElement
    ) {
      let isDragging = false;
      let startedDragging = false;
      let initialMouseY = 0;
      let initialTriggerTop = 0;
      
      // Show the right border indicator only
      const showBorders = () => {
        rightIndicator.style.display = 'block';
        
        // Use a small timeout to ensure display change takes effect first
        setTimeout(() => {
          rightIndicator.classList.add('active');
          rightIndicator.classList.add('highlight');
        }, 10);
      };
      
      // Hide the border indicators
      const hideBorders = () => {
        rightIndicator.classList.remove('active');
        rightIndicator.classList.remove('highlight');
        
        // Use a small timeout for the fade out effect
        setTimeout(() => {
          rightIndicator.style.display = 'none';
        }, 200);
      };
      
      // Make the grip element directly draggable
      const gripIcon = triggerIcon.querySelector('.superprompt-grip-icon') as HTMLElement;
      if (!gripIcon) {
        console.error('Grip icon not found');
        return;
      }
      
      // Mouse down on grip icon
      gripIcon.onmousedown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('Grip mousedown detected');
        isDragging = true;
        startedDragging = false;
        
        // Record initial positions
        initialMouseY = e.clientY;
        initialTriggerTop = triggerContainer.getBoundingClientRect().top;
        
        triggerIcon.classList.add('dragging');
        showBorders();
        
        return false;
      };
      
      // Mouse move anywhere on document
      document.onmousemove = (e) => {
        if (!isDragging) return;
        
        // Mark as actively dragging after a small movement
        if (!startedDragging && Math.abs(e.clientY - initialMouseY) > 5) {
          startedDragging = true;
        }
        
        if (startedDragging) {
          // Calculate new Y position
          const deltaY = e.clientY - initialMouseY;
          let newTop = initialTriggerTop + deltaY;
          
          // Constrain to viewport bounds with some padding
          const triggerHeight = triggerContainer.offsetHeight;
          const minTop = 10; // 10px from top
          const maxTop = window.innerHeight - triggerHeight - 10; // 10px from bottom
          
          newTop = Math.max(minTop, Math.min(newTop, maxTop));
          
          // Update position
          triggerContainer.style.top = `${newTop}px`;
        }
      };
      
      // Mouse up anywhere on document
      document.onmouseup = (e) => {
        if (!isDragging) return;
        
        console.log('Mouse up detected, was dragging');
        
        // Only save position if we actually dragged (not just clicked)
        if (startedDragging) {
          // Always set position to 'right'
          triggerStore.setPosition('', 'right');
          
          // Save vertical position
          const topPosition = triggerContainer.style.top;
          console.log(`Saving vertical position: ${topPosition}`);
          localStorage.setItem('superprompt-trigger-top', topPosition);
        }
        
        // Reset drag state
        isDragging = false;
        startedDragging = false;
        triggerIcon.classList.remove('dragging');
        
        // Hide the borders
        hideBorders();
      };
      
      // Initial state
      hideBorders();
      
      // Cleanup function
      return () => {
        gripIcon.onmousedown = null;
        document.onmousemove = null;
        document.onmouseup = null;
      };
    }
    
    // Get the currently focused input element
    function getFocusedInput(): Element | null {
      const activeElement = document.activeElement;
      if (!activeElement) return null;
      
      // Check if it's an input/textarea/contenteditable
      if (
        activeElement instanceof HTMLInputElement || 
        activeElement instanceof HTMLTextAreaElement ||
        activeElement.hasAttribute('contenteditable')
      ) {
        return activeElement;
      }
      
      return null;
    }
    
    // Utility to select all text in an input element
    function selectAllText(element: Element) {
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        element.focus();
        element.select();
      } else if (element.hasAttribute('contenteditable')) {
        // For contenteditable elements
        const range = document.createRange();
        range.selectNodeContents(element);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
    
    // Disable/remove all trigger icons
    function disableTrigger() {
      // Remove the data attribute from body
      document.body.removeAttribute('data-superprompt-trigger');
      
      // The actual UI elements will be handled by WXT's cleanup
    }
  }
}); 