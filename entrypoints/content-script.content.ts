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
          
          // Add the back button
          const backButton = document.createElement('div');
          backButton.className = 'superprompt-back-button';
          backButton.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-undo-2">
              <path d="M9 14 4 9l5-5"/>
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/>
            </svg>
          `;
          
          // Assemble the UI
          triggerIcon.appendChild(iconImg);
          triggerIcon.appendChild(gripIcon);
          triggerIcon.appendChild(backButton);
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
            console.log('=== GLOBAL TRIGGER CLICK DEBUG ===');
            
            // Don't trigger if click is on the grip icon
            if (e.target && (e.target as Element).closest('.superprompt-grip-icon')) {
              console.log('Click on grip icon, ignoring');
              return;
            }
            
            // Handle back button click
            if (e.target && (e.target as Element).closest('.superprompt-back-button')) {
              console.log('Back button clicked');
              handleBackClick(triggerIcon);
              e.stopPropagation();
              return;
            }
            
            // Don't trigger click during drag
            if (triggerIcon.classList.contains('dragging')) {
              console.log('Icon is being dragged, ignoring click');
              return;
            }
            
            // Don't trigger if back button is visible (already refined)
            if (triggerIcon.classList.contains('has-back')) {
              console.log('Text already refined, click back button to restore');
              return;
            }
            
            console.log('Click handler activated - starting text detection...');
            
            // Add processing visual feedback
            triggerIcon.classList.add('processing');
            
            // Multiple strategies to find the target input
            let focusedElement = null;
            let initialText = '';
            
            console.log('--- DETECTION STRATEGY 1: Currently focused element ---');
            focusedElement = document.activeElement;
            console.log('document.activeElement:', focusedElement);
            console.log('Is editable?', focusedElement ? isEditableElement(focusedElement) : 'N/A');
            
            if (focusedElement && isEditableElement(focusedElement)) {
              console.log('✅ Found focused editable element:', focusedElement);
              if (focusedElement instanceof HTMLInputElement || focusedElement instanceof HTMLTextAreaElement) {
                initialText = focusedElement.value;
                console.log('Extracted text from input/textarea:', initialText);
              } else if (focusedElement.hasAttribute('contenteditable')) {
                initialText = focusedElement.textContent || '';
                console.log('Extracted text from contenteditable:', initialText);
              }
            }
            
            // Strategy 2: Find inputs with content
            if (!initialText.trim()) {
              console.log('--- DETECTION STRATEGY 2: Find inputs with content ---');
              const allInputs = document.querySelectorAll('input, textarea, [contenteditable="true"], [contenteditable=""]');
              console.log('Found inputs:', allInputs.length);
              
              for (const input of Array.from(allInputs)) {
                if (isEditableElement(input)) {
                  let hasContent = false;
                  let contentText = '';
                  
                  if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
                    contentText = input.value.trim();
                    hasContent = contentText.length > 0;
                  } else if (input.hasAttribute('contenteditable')) {
                    contentText = (input.textContent || '').trim();
                    hasContent = contentText.length > 0;
                  }
                  
                  console.log('Input element:', input, 'Content:', contentText, 'HasContent:', hasContent);
                  
                  if (hasContent) {
                    console.log('✅ Found input with content:', input);
                    focusedElement = input;
                    initialText = contentText;
                    break;
                  }
                }
              }
            }
            
            // Strategy 3: Find the most recently clicked input
            if (!initialText.trim()) {
              console.log('--- DETECTION STRATEGY 3: Find recently clicked input ---');
              const allInputs = document.querySelectorAll('input, textarea, [contenteditable="true"], [contenteditable=""]');
              
              for (const input of Array.from(allInputs)) {
                if (isEditableElement(input) && isElementVisible(input)) {
                  console.log('Visible input found:', input);
                  
                  // Focus this input and try to get its content
                  try {
                    (input as HTMLElement).focus();
                    
                    if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
                      initialText = input.value;
                    } else if (input.hasAttribute('contenteditable')) {
                      initialText = input.textContent || '';
                    }
                    
                    if (initialText.trim()) {
                      console.log('✅ Found content after focusing:', input, 'Text:', initialText);
                      focusedElement = input;
                      break;
                    }
                  } catch (error) {
                    console.log('Error focusing input:', error);
                  }
                }
              }
            }
            
            console.log('=== FINAL DETECTION RESULTS ===');
            console.log('Selected element:', focusedElement);
            console.log('Extracted text:', `"${initialText}"`);
            console.log('Text length:', initialText.length);
            console.log('Text trimmed length:', initialText.trim().length);
            
            // Store original text for back functionality
            if (initialText.trim()) {
              console.log('✅ Text found - proceeding with refinement');
              localStorage.setItem('superprompt-original-text', initialText);
              
              // Store element reference directly for reliability
              (window as any).__superprompt_target_element = focusedElement;
              
              // Process refinement directly
              if (focusedElement) {
                handleDirectRefinement(initialText, focusedElement, triggerIcon);
              }
            } else {
              // Remove processing state
              triggerIcon.classList.remove('processing');
              console.log('❌ No text found in any input field to refine');
              console.log('All inputs on page:');
              const allInputs = document.querySelectorAll('input, textarea, [contenteditable]');
              allInputs.forEach((input, index) => {
                console.log(`Input ${index}:`, input, 'Visible:', isElementVisible(input), 'Editable:', isEditableElement(input));
              });
            }
            
            // Prevent event propagation
            e.stopPropagation();
          };
          
          triggerIcon.addEventListener('click', handleClick);
          
          // Disable right-click and other interactions
          triggerIcon.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Context menu disabled on trigger icon');
          });
          
          // Disable double-click
          triggerIcon.addEventListener('dblclick', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Double-click disabled on trigger icon');
          });
          
          // Disable middle mouse button
          triggerIcon.addEventListener('auxclick', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Auxiliary click disabled on trigger icon');
          });
          
          // Disable selection of the icon
          triggerIcon.addEventListener('selectstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
          });
          
          // Update position on window resize
          const handleResize = () => {
            updatePosition(triggerContainer, triggerStore.getPosition('') || 'right');
          };
          
          window.addEventListener('resize', handleResize);
          
          // Return cleanup function
          return () => {
            if (cleanupDrag) cleanupDrag();
            triggerIcon.removeEventListener('click', handleClick);
            triggerIcon.removeEventListener('contextmenu', (e) => e.preventDefault());
            triggerIcon.removeEventListener('dblclick', (e) => e.preventDefault());
            triggerIcon.removeEventListener('auxclick', (e) => e.preventDefault());
            triggerIcon.removeEventListener('selectstart', (e) => e.preventDefault());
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
    
    // Check if element is editable (input, textarea, or contenteditable)
    function isEditableElement(element: Element): boolean {
      return element instanceof HTMLInputElement || 
             element instanceof HTMLTextAreaElement ||
             element.hasAttribute('contenteditable');
    }
    
    // Get the currently focused input element
    function getFocusedInput(): Element | null {
      // First try to get the currently focused element
      const focused = document.activeElement;
      if (focused && isEditableElement(focused)) {
        console.log('Found focused editable element:', focused);
        return focused;
      }
      
      // If no focused element, look for the most recent input that user might have clicked
      const allInputs = document.querySelectorAll('input, textarea, [contenteditable="true"], [contenteditable=""]');
      
      // Try to find the most recently interacted input
      for (const input of Array.from(allInputs)) {
        if (isEditableElement(input)) {
          // Check if this input has content or was recently focused
          let hasContent = false;
          if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) {
            hasContent = input.value.trim().length > 0;
          } else if (input.hasAttribute('contenteditable')) {
            hasContent = (input.textContent || '').trim().length > 0;
          }
          
          if (hasContent) {
            console.log('Found input with content:', input);
            return input;
          }
        }
      }
      
      // If still no match, try to find any visible input
      for (const input of Array.from(allInputs)) {
        if (isEditableElement(input) && isElementVisible(input)) {
          console.log('Found visible input element:', input);
          return input;
        }
      }
      
      console.log('No suitable input element found');
      return null;
    }
    
    // Check if element is visible on the page
    function isElementVisible(element: Element): boolean {
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && 
             rect.height > 0 && 
             style.display !== 'none' && 
             style.visibility !== 'hidden' && 
             style.opacity !== '0';
    }
    
    // Utility to select all text in an input element
    function selectAllText(element: Element) {
      if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
        element.select();
      } else if (element.hasAttribute('contenteditable')) {
        const range = document.createRange();
        range.selectNodeContents(element);
        const selection = window.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    }
    
    // Get a CSS selector for an element
    function getElementSelector(element: Element | null): string {
      if (!element) return '';
      
      // Try to get a unique identifier
      if (element.id) return `#${element.id}`;
      
      // Use classes if available
      if (element.className && typeof element.className === 'string') {
        const classes = element.className.split(' ').filter(c => c.trim()).slice(0, 2);
        if (classes.length > 0) {
          return `.${classes.join('.')}`;
        }
      }
      
      // Fall back to tag name with position
      const tagName = element.tagName.toLowerCase();
      const siblings = Array.from(element.parentElement?.children || []);
      const index = siblings.indexOf(element);
      return `${tagName}:nth-child(${index + 1})`;
    }
    
    // Handle direct refinement without opening UI
    async function handleDirectRefinement(text: string, element: Element, triggerIcon: HTMLElement) {
      console.log('=== HANDLE DIRECT REFINEMENT DEBUG ===');
      console.log('Input text LENGTH:', text.length);
      console.log('Input text CONTENT:', `"${text}"`);
      console.log('Target element:', element);
      console.log('Element tag:', element.tagName);
      console.log('Element type:', element.constructor.name);
      
      try {
        console.log('🚀 Starting refinement process...');
        console.log('📋 Text being sent to PortkeyAI:', `"${text}"`);
        
        // Import and call the Global Trigger Service
        const { refineWithGlobalTrigger } = await import('../lib/services/global-trigger-service');
        console.log('✅ Global Trigger Service imported');
        
        console.log('📤 Calling refineWithGlobalTrigger...');
        console.log('📤 Parameters: userInput =', `"${text}"`);
        
        const result = await refineWithGlobalTrigger(text);
        console.log('📥 Received refinement result:', result);
        console.log('📥 Original text in result:', `"${result.originalText}"`);
        console.log('📥 Refined text in result:', `"${result.refinedPrompt}"`);
        console.log('📥 Success status:', result.success);
        
        if (result.success && result.refinedPrompt && result.refinedPrompt !== text) {
          console.log('✅ Text was successfully refined!');
          console.log('📊 Text comparison:');
          console.log('   Original length:', text.length);
          console.log('   Refined length:', result.refinedPrompt.length);
          console.log('   Change:', ((result.refinedPrompt.length - text.length) / text.length * 100).toFixed(1) + '%');
          
          console.log('🔄 Attempting to insert refined text back into element...');
          console.log('🎯 Target element details:');
          console.log('   - Tag:', element.tagName);
          console.log('   - Type:', element.constructor.name);
          console.log('   - In DOM:', document.contains(element));
          console.log('   - Visible:', isElementVisible(element));
          console.log('   - Editable:', isEditableElement(element));
          
          // Insert the refined text back
          insertTextIntoElement(element, result.refinedPrompt);
          
          // Show back button
          console.log('🔄 Showing back button');
          const backButton = triggerIcon.querySelector('.superprompt-back-button') as HTMLElement;
          if (backButton) {
            backButton.style.display = 'block';
            triggerIcon.classList.add('has-back');
            console.log('✅ Back button shown');
          } else {
            console.warn('⚠️ Back button element not found in trigger icon');
            console.log('Available elements in trigger icon:');
            const children = Array.from(triggerIcon.children);
            children.forEach((child, index) => {
              console.log(`   ${index}: ${child.tagName}.${child.className}`);
            });
          }
        } else if (!result.success) {
          console.warn('⚠️ Refinement service reported failure');
          console.log('Error details:', result.error);
          
          // Still try to show the refined text if available
          if (result.refinedPrompt && result.refinedPrompt !== text) {
            console.log('📝 Using fallback refined text despite service failure');
            insertTextIntoElement(element, result.refinedPrompt);
          }
        } else if (result.refinedPrompt === text) {
          console.warn('⚠️ Refined text is identical to original - no changes made');
          console.log('This might indicate:');
          console.log('  1. The original text was already optimal');
          console.log('  2. The PortkeyAI service didn\'t process the request');
          console.log('  3. There was an issue with the API call');
        } else {
          console.warn('⚠️ No refined text received');
          console.log('Result object:', result);
        }
        
        // Remove processing state
        triggerIcon.classList.remove('processing');
        console.log('✅ Processing state removed');
        
      } catch (error) {
        console.error('❌ Error in handleDirectRefinement:', error);
        
        // Type-safe error handling
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        const errorStack = error instanceof Error ? error.stack : 'No stack trace';
        const errorName = error instanceof Error ? error.name : 'Unknown';
        
        console.error('🔍 Detailed error information:');
        console.error('   Name:', errorName);
        console.error('   Message:', errorMessage);
        console.error('   Stack:', errorStack);
        
        // Remove processing state on error
        triggerIcon.classList.remove('processing');
        
        // Show user-friendly error
        console.log('💬 Showing error notification to user');
        alert(`Failed to refine text: ${errorMessage}`);
      }
    }
    
    // Insert text into a specific element
    function insertTextIntoElement(element: Element, text: string) {
      console.log('=== INSERTING TEXT ===');
      console.log('Element:', element);
      console.log('Element type:', element.constructor.name);
      console.log('Element tag:', element.tagName);
      console.log('Text to insert:', text);
      
      try {
        // Validate element is still in the DOM
        if (!document.contains(element)) {
          console.error('❌ Element is no longer in the DOM');
          return;
        }
        
        // Ensure element is visible and editable
        if (!isElementVisible(element) || !isEditableElement(element)) {
          console.error('❌ Element is not visible or editable');
          return;
        }
        
        if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
          console.log('Handling input/textarea element');
          
          try {
            // Focus the element first
            element.focus();
            
            // Use a more reliable method to set the value
            const descriptor = Object.getOwnPropertyDescriptor(element, 'value') ||
                              Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value');
            
            if (descriptor && descriptor.set) {
              descriptor.set.call(element, text);
            } else {
              element.value = text;
            }
            
            // Set cursor to end
            try {
              element.setSelectionRange(text.length, text.length);
            } catch (selectionError) {
              console.warn('Could not set selection range:', selectionError);
            }
            
            // Trigger events for framework compatibility
            console.log('Triggering events for framework compatibility');
            
            // Use more comprehensive event triggering
            const events = [
              new Event('focus', { bubbles: true, cancelable: true }),
              new Event('input', { bubbles: true, cancelable: true }),
              new Event('change', { bubbles: true, cancelable: true }),
              new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'Enter' }),
              new KeyboardEvent('keyup', { bubbles: true, cancelable: true, key: 'Enter' })
            ];
            
            events.forEach(event => {
              try {
                element.dispatchEvent(event);
              } catch (eventError) {
                console.warn('Error dispatching event:', event.type, eventError);
              }
            });
            
            // Special handling for React elements
            if ((element as any)._valueTracker) {
              try {
                console.log('Detected React element, updating value tracker');
                (element as any)._valueTracker.setValue('');
              } catch (reactError) {
                console.warn('Error updating React value tracker:', reactError);
              }
            }
            
            console.log('✅ Successfully inserted text into input/textarea');
            
          } catch (inputError) {
            console.error('❌ Error handling input/textarea:', inputError);
            throw inputError;
          }
          
        } else if (element.hasAttribute('contenteditable')) {
          console.log('Handling contenteditable element');
          
          try {
            const editableElement = element as HTMLElement;
            
            // Focus first
            editableElement.focus();
            
            // Set the text content
            editableElement.textContent = text;
            
            // Set cursor to end
            try {
              const range = document.createRange();
              const selection = window.getSelection();
              if (selection && range) {
                range.selectNodeContents(editableElement);
                range.collapse(false);
                selection.removeAllRanges();
                selection.addRange(range);
              }
            } catch (rangeError) {
              console.warn('Could not set cursor position:', rangeError);
            }
            
            // Trigger events
            const events = [
              new Event('focus', { bubbles: true }),
              new Event('input', { bubbles: true }),
              new Event('change', { bubbles: true }),
              new KeyboardEvent('keyup', { bubbles: true })
            ];
            
            events.forEach(event => {
              try {
                element.dispatchEvent(event);
              } catch (eventError) {
                console.warn('Error dispatching event:', event.type, eventError);
              }
            });
            
            console.log('✅ Successfully inserted text into contenteditable');
            
          } catch (editableError) {
            console.error('❌ Error handling contenteditable:', editableError);
            throw editableError;
          }
          
        } else {
          console.warn('❌ Element is not editable:', element);
          console.warn('Element tag:', element.tagName);
          console.warn('Element attributes:', Array.from(element.attributes).map(attr => `${attr.name}="${attr.value}"`));
          return;
        }
        
        // Verify the text was actually inserted
        setTimeout(() => {
          try {
            let currentValue = '';
            if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
              currentValue = element.value;
            } else if (element.hasAttribute('contenteditable')) {
              currentValue = element.textContent || '';
            }
            
            if (currentValue === text) {
              console.log('✅ Text insertion verified successful');
            } else {
              console.warn('⚠️ Text insertion may have failed');
              console.warn('Expected:', text);
              console.warn('Actual:', currentValue);
            }
          } catch (verificationError) {
            console.warn('Error during verification:', verificationError);
          }
        }, 100);
        
      } catch (error) {
        console.error('❌ Error inserting text:', error);
        
        // Provide more detailed error information
        if (error instanceof DOMException) {
          console.error('DOMException details:', {
            name: error.name,
            message: error.message,
            code: error.code
          });
        }
        
        // Try a simpler fallback method
        try {
          console.log('🔄 Attempting fallback text insertion method...');
          if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
            element.value = text;
            element.dispatchEvent(new Event('input', { bubbles: true }));
            console.log('✅ Fallback insertion successful');
          }
        } catch (fallbackError) {
          console.error('❌ Fallback insertion also failed:', fallbackError);
        }
      }
    }
    
    // Show back button to restore original text
    function showBackButton(triggerIcon: HTMLElement) {
      // Add back button state
      triggerIcon.classList.add('has-back');
      
      // Auto-hide after 10 seconds
      setTimeout(() => {
        triggerIcon.classList.remove('has-back');
      }, 10000);
    }
    
    // Handle back button click to restore original text
    function handleBackClick(triggerIcon: HTMLElement) {
      const originalText = localStorage.getItem('superprompt-original-text');
      const targetElement = (window as any).__superprompt_target_element;
      
      if (originalText && targetElement) {
        console.log('Restoring original text to stored element');
        insertTextIntoElement(targetElement, originalText);
        console.log('Restored original text');
      } else {
        console.warn('Cannot restore: missing original text or target element');
      }
      
      // Remove back button state
      triggerIcon.classList.remove('has-back');
      
      // Clear stored data
      localStorage.removeItem('superprompt-original-text');
      delete (window as any).__superprompt_target_element;
    }
    
    // Disable/remove all trigger icons
    function disableTrigger() {
      // Remove the data attribute from body
      document.body.removeAttribute('data-superprompt-trigger');
      
      // The actual UI elements will be handled by WXT's cleanup
    }
  }
});
