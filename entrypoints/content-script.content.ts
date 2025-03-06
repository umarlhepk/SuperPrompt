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
          
          // Add the drag grip indicator
          const gripIcon = document.createElement('div');
          gripIcon.className = 'superprompt-grip-icon';
          
          // Assemble the UI
          triggerIcon.appendChild(iconImg);
          triggerIcon.appendChild(gripIcon);
          triggerContainer.appendChild(triggerIcon);
          container.appendChild(leftBorderIndicator);
          container.appendChild(rightBorderIndicator);
          container.appendChild(triggerContainer);
          
          // Set initial position
          updatePosition(triggerContainer, position);
          
          // Setup draggable functionality
          setupDraggable(triggerIcon, triggerContainer, leftBorderIndicator, rightBorderIndicator);
          
          // Setup click handler
          triggerIcon.addEventListener('click', (e) => {
            // Don't trigger click during drag
            if (triggerIcon.classList.contains('dragging')) {
              return;
            }
            
            // Visual feedback for click
            triggerIcon.classList.add('clicked');
            setTimeout(() => triggerIcon.classList.remove('clicked'), 200);
            
            // Find currently focused input element and select text
            const focusedElement = getFocusedInput();
            if (focusedElement) {
              selectAllText(focusedElement);
            } else {
              console.log('No focused input element found');
            }
            
            // Prevent event propagation
            e.stopPropagation();
          });
          
          // Update position on window resize
          window.addEventListener('resize', () => {
            updatePosition(triggerContainer, position);
          });
        }
      });
      
      // Mount the UI
      ui.mount();
    }
    
    // Update trigger position
    function updatePosition(triggerContainer: HTMLElement, position: string) {
      if (position === 'left') {
        // Position on the left window border at center
        triggerContainer.style.position = 'fixed';
        triggerContainer.style.left = '0';
        triggerContainer.style.right = 'auto';
        triggerContainer.style.top = '50%';
        triggerContainer.style.transform = 'translate(-50%, -50%)';
      } else {
        // Default: Position on the right window border at center
        triggerContainer.style.position = 'fixed';
        triggerContainer.style.right = '0';
        triggerContainer.style.left = 'auto';
        triggerContainer.style.top = '50%';
        triggerContainer.style.transform = 'translate(50%, -50%)';
      }
    }
    
    // Setup draggable functionality
    function setupDraggable(
      triggerIcon: HTMLElement,
      triggerContainer: HTMLElement,
      leftIndicator: HTMLElement,
      rightIndicator: HTMLElement
    ) {
      let isDragging = false;
      let currentPosition = triggerStore.getPosition('') || 'right';
      
      // Show the border indicators during drag
      const showBorders = () => {
        leftIndicator.classList.add('active');
        rightIndicator.classList.add('active');
      };
      
      // Hide the border indicators after drag
      const hideBorders = () => {
        leftIndicator.classList.remove('active');
        leftIndicator.classList.remove('highlight');
        rightIndicator.classList.remove('active');
        rightIndicator.classList.remove('highlight');
      };
      
      // Highlight the border based on cursor position
      const highlightBorder = (x: number) => {
        const screenMiddleX = window.innerWidth / 2;
        
        if (x < screenMiddleX) {
          leftIndicator.classList.add('highlight');
          rightIndicator.classList.remove('highlight');
        } else {
          leftIndicator.classList.remove('highlight');
          rightIndicator.classList.add('highlight');
        }
      };
      
      // Handle mouse down to start dragging
      triggerIcon.addEventListener('mousedown', (e) => {
        isDragging = true;
        
        triggerIcon.classList.add('dragging');
        showBorders();
        
        // Prevent default to avoid text selection while dragging
        e.preventDefault();
      });
      
      // Handle mouse move during drag
      document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        
        highlightBorder(e.clientX);
      });
      
      // Handle mouse up to end dragging
      document.addEventListener('mouseup', (e) => {
        if (!isDragging) return;
        
        isDragging = false;
        triggerIcon.classList.remove('dragging');
        
        // Determine new position
        const screenMiddleX = window.innerWidth / 2;
        
        // Update position based on where it was dropped
        if (e.clientX < screenMiddleX) {
          currentPosition = 'left';
        } else {
          currentPosition = 'right';
        }
        
        // Save position preference in store
        triggerStore.setPosition('', currentPosition);
        
        // Update the trigger position
        updatePosition(triggerContainer, currentPosition);
        
        // Hide the borders
        hideBorders();
      });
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