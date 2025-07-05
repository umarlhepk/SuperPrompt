/**
 * SuperPrompt Global Trigger - Content Script for Prompt Engineering
 * 
 * Features:
 * - Only works on websites enabled in Integration tab
 * - Double-click activation for better UX
 * - Extension color scheme integration
 * - Advanced text detection across multiple frameworks
 * - Persona-aware refinement using selected persona from tab
 * - Clean, minimal UI optimized for prompt engineering
 * - Reliable text insertion without auto-enter triggering
 * - Comprehensive error handling and fallbacks
 */

import { defineContentScript } from 'wxt/sandbox';
import { AdvancedTextDetector } from '../lib/services/global-trigger-service';
import { AdvancedTextInserter } from '../lib/services/advanced-text-inserter';
import { refineWithGlobalTrigger } from '../lib/services/global-trigger-service';
import { ModernTriggerUI } from '../lib/ui/modern-trigger-ui';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    console.log('🚀 SuperPrompt Global Trigger - Prompt Engineering Ready');

    let triggerContainer: HTMLElement | null = null;
    let currentTargetElement: Element | null = null;
    let isProcessing = false;
    let isEnabled = false;
    let promptRefinementEnabled = true;

    // Check if current website is enabled in integration tab and prompt refinement is enabled
    function checkIfEnabled() {
      Promise.all([
        new Promise<boolean>((resolve) => {
      chrome.runtime.sendMessage({ type: 'CHECK_PLATFORM_STATUS' }, (response) => {
            resolve(response?.enabled || false);
          });
        }),
        new Promise<boolean>((resolve) => {
          chrome.storage.sync.get(['settings-storage'], (result) => {
            let enabled = true; // Default to true
            
            try {
              const rawData = result['settings-storage'];
              
              console.log('🔧 Raw storage data:', { 
                rawData, 
                type: typeof rawData,
                keys: rawData ? Object.keys(rawData) : 'null' 
              });
              
              if (rawData) {
                let settingsData;
                
                // Zustand persist stores as JSON string, parse it
                if (typeof rawData === 'string') {
                  settingsData = JSON.parse(rawData);
                  console.log('🔧 Parsed JSON data:', settingsData);
                } else {
                  settingsData = rawData;
                  console.log('🔧 Direct object data:', settingsData);
                }
                
                // Now check for the setting in the parsed data
                if (settingsData) {
                  // Try direct access first
                  if (typeof settingsData.promptRefinementEnabled === 'boolean') {
                    enabled = settingsData.promptRefinementEnabled;
                    console.log('🔧 Found setting (direct):', enabled);
                  }
                  // Try state nested access  
                  else if (settingsData.state && typeof settingsData.state.promptRefinementEnabled === 'boolean') {
                    enabled = settingsData.state.promptRefinementEnabled;
                    console.log('🔧 Found setting (state nested):', enabled);
                  }
                  // Try version nested access (Zustand persist format)
                  else if (settingsData.version && settingsData.state && typeof settingsData.state.promptRefinementEnabled === 'boolean') {
                    enabled = settingsData.state.promptRefinementEnabled;
                    console.log('🔧 Found setting (version nested):', enabled);
                  }
                  else {
                    console.log('🔧 Setting not found in any expected location, using default:', enabled);
                  }
                }
              } else {
                console.log('🔧 No settings data found, using default:', enabled);
              }
            } catch (error) {
              console.error('🔧 Error parsing settings data:', error);
              enabled = true; // Default to true on error
            }
            
            console.log('🔧 Final prompt refinement enabled value:', enabled);
            resolve(enabled);
          });
        })
      ]).then(([platformEnabled, refinementEnabled]) => {
        isEnabled = platformEnabled && refinementEnabled;
        promptRefinementEnabled = refinementEnabled;
        
        console.log('🌍 Platform status:', platformEnabled ? 'ENABLED' : 'DISABLED');
        console.log('🔧 Prompt refinement:', refinementEnabled ? 'ENABLED' : 'DISABLED');
        console.log('📊 Overall trigger status:', isEnabled ? 'ACTIVE' : 'INACTIVE');
        
        if (isEnabled && !triggerContainer) {
          initializeGlobalTrigger();
        } else if (!isEnabled && triggerContainer) {
          cleanup();
        }
      });
    }

    // Listen for platform status updates from background
    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'PLATFORM_STATUS_UPDATE') {
        checkIfEnabled(); // Re-check both platform and setting status
      }
      else if (message.type === 'SETTINGS_CHANGED' && message.setting === 'promptRefinementEnabled') {
        console.log('🔧 Direct settings update received:', message.value);
        promptRefinementEnabled = message.value;
        checkIfEnabled(); // Re-check with new setting
      }
    });

    // Listen for settings changes
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'sync' && changes['settings-storage']) {
        console.log('🔧 Settings changed in storage:', changes['settings-storage']);
        
        // Parse the new value and extract promptRefinementEnabled
        try {
          const newValue = changes['settings-storage'].newValue;
          if (newValue) {
            let settingsData;
            if (typeof newValue === 'string') {
              settingsData = JSON.parse(newValue);
            } else {
              settingsData = newValue;
            }
            
            // Update local variable immediately
            if (settingsData && typeof settingsData.promptRefinementEnabled === 'boolean') {
              promptRefinementEnabled = settingsData.promptRefinementEnabled;
              console.log('🔧 Updated promptRefinementEnabled from storage change:', promptRefinementEnabled);
            } else if (settingsData?.state && typeof settingsData.state.promptRefinementEnabled === 'boolean') {
              promptRefinementEnabled = settingsData.state.promptRefinementEnabled;
              console.log('🔧 Updated promptRefinementEnabled from storage change (nested):', promptRefinementEnabled);
            }
          }
        } catch (error) {
          console.error('🔧 Error parsing storage change:', error);
        }
        
        checkIfEnabled(); // Re-check when settings change
      }
    });

    // Initialize the global trigger system (only on enabled sites)
    function initializeGlobalTrigger() {
      if (!isEnabled) {
        console.log('⏸️ Site not enabled, skipping trigger initialization');
        return;
      }

      console.log('🔧 Initializing Global Trigger for Prompt Engineering...');

      // Inject styles
      ModernTriggerUI.injectStyles();

      // Create trigger element
      triggerContainer = ModernTriggerUI.createTriggerElement();
      document.body.appendChild(triggerContainer);

      // Setup drag functionality
      ModernTriggerUI.setupDragFunctionality(triggerContainer);

      // Setup event handlers
      setupEventHandlers();

      // Setup intelligent control panel interaction tracking
      setupControlPanelInteractionTracking();

      // Mark as initialized
      document.body.setAttribute('data-superprompt-trigger', 'enabled');

      console.log('✅ Global Trigger System initialized for prompt engineering');
    }

    // Setup all event handlers for prompt engineering workflow
    function setupEventHandlers() {
      if (!triggerContainer) return;

      const trigger = triggerContainer.querySelector('.superprompt-trigger-icon') as HTMLElement;

      // Main trigger DOUBLE-CLICK handler
      if (trigger) {
        trigger.addEventListener('dblclick', async (e) => {
          // Don't trigger if clicking on grip or control buttons
          if ((e.target as HTMLElement).closest('.superprompt-grip-icon') ||
              (e.target as HTMLElement).closest('.superprompt-control-panel')) {
            return;
          }

          e.preventDefault();
          e.stopPropagation();
          
          if (isProcessing) {
            console.log('⏸️ Processing in progress, ignoring double-click');
            return;
          }

          await performPromptRefinement();
        });

        // Add visual feedback for single click
        trigger.addEventListener('click', (e) => {
          // Don't show feedback if clicking on grip or control buttons
          if ((e.target as HTMLElement).closest('.superprompt-grip-icon') ||
              (e.target as HTMLElement).closest('.superprompt-control-panel')) {
            return;
          }

          // Show quick feedback
          trigger.style.transform = 'scale(0.95)';
          setTimeout(() => {
            trigger.style.transform = '';
          }, 150);
        });
      }

      // Control buttons use the superprompt-control-action event handler below

      // Listen for control panel actions from the UI
      document.addEventListener('superprompt-control-action', async (e: Event) => {
        e.preventDefault();
        e.stopPropagation();
        
        const customEvent = e as CustomEvent;
        const action = customEvent.detail?.action;
        
        console.log('🎯 Button clicked:', {
          action,
          hasCurrentElement: !!currentTargetElement,
          isProcessing,
          hasHistory: currentTargetElement ? AdvancedTextInserter.hasHistory(currentTargetElement) : false
        });
        
        if (!action || !currentTargetElement || isProcessing) {
          console.warn('⚠️ Action blocked:', { action, hasCurrentElement: !!currentTargetElement, isProcessing });
          return;
        }

        // Debug: Check what's in cache before action
        if (currentTargetElement) {
          const history = AdvancedTextInserter.getHistory(currentTargetElement);
          console.log('📊 Cache before action:', {
            originalText: history.originalText,
            lastRefinedText: history.lastRefinedText,
            timestamp: new Date(history.timestamp).toLocaleTimeString()
          });
        }

        // Show immediate feedback
        showControlPanelBriefly();

        try {
          console.log(`🔄 Performing ${action} action...`);
          
          let result;
          if (action === 'undo') {
            // Right arrow (green) - Go back to refined prompt
            console.log('➡️ GREEN BUTTON: Going to refined prompt');
            result = await AdvancedTextInserter.restoreRefinedText(currentTargetElement);
          } else if (action === 'restore') {
            // Left arrow (gray) - Go back to original prompt  
            console.log('⬅️ GRAY BUTTON: Going to original prompt');
            result = await AdvancedTextInserter.restoreOriginalText(currentTargetElement);
          } else {
            throw new Error(`Unknown action: ${action}`);
          }
          
          if (result.success) {
            console.log(`✅ ${action} completed successfully`);
            updateUIState();
            // Hide control panel after successful action
            hideControlPanelWithDelay();
          } else {
            console.warn(`⚠️ ${action} failed:`, result.error);
          }
        } catch (error) {
          console.error(`❌ ${action} failed:`, error);
        }
      });
    }

    // Perform the complete prompt refinement process
    async function performPromptRefinement() {
      console.log('🔄 === STARTING PROMPT REFINEMENT PROCESS ===');

      if (!triggerContainer) {
        console.error('❌ Trigger container not found');
        return;
      }

      // Set processing state
      isProcessing = true;
      updateUIState();

      try {
        // Step 1: Advanced text detection
        console.log('🔍 Step 1: Detecting prompt text...');
        const detectionResult = await AdvancedTextDetector.detectText();
        
        if (!detectionResult) {
          throw new Error('No prompt text detected in any input field');
        }

        console.log('✅ Prompt text detected:', {
          text: detectionResult.text.substring(0, 100) + '...',
          elementType: detectionResult.elementType,
          framework: detectionResult.framework,
          confidence: detectionResult.confidence
        });

        // Store the target element
        currentTargetElement = detectionResult.element;

        // Step 1.5: Apply shimmer effect to the detected text
        console.log('✨ Step 1.5: Applying shimmer animation to text...');
        await ModernTriggerUI.applyTextShimmer(detectionResult.element);

        // Step 2: Persona-aware prompt refinement
        console.log('🎭 Step 2: Refining prompt with AI...');
        const refinementResult = await refineWithGlobalTrigger(detectionResult.text);

        if (!refinementResult.success) {
          throw new Error(refinementResult.error || 'Prompt refinement failed');
        }

        console.log('✅ Prompt refinement successful:', {
          originalLength: refinementResult.originalText.length,
          refinedLength: refinementResult.refinedPrompt.length,
          personaUsed: refinementResult.personaUsed,
          processingTime: refinementResult.processingTime
        });

        // Step 3: Advanced text insertion without auto-enter
        console.log('🔧 Step 3: Inserting refined prompt...');
        const insertionResult = await AdvancedTextInserter.insertText(
          detectionResult.element,
          refinementResult.refinedPrompt,
          refinementResult.originalText
        );

        if (!insertionResult.success) {
          throw new Error(insertionResult.error || 'Text insertion failed');
        }

        // Stop shimmer effect after successful text insertion
        ModernTriggerUI.stopTextShimmer(detectionResult.element);

        console.log('✅ Refined prompt inserted successfully:', {
          framework: insertionResult.framework,
          method: insertionResult.method
        });

        // Step 4: Update UI with success state and show controls intelligently
        ModernTriggerUI.triggerSuccessAnimation(triggerContainer);
        updateUIState();
        
        // Show controls after successful refinement with intelligent timing
        showControlsAfterRefinement();

        console.log('🎯 Prompt refinement process completed successfully');

      } catch (error) {
        console.error('❌ Prompt refinement process failed:', error);
        
        // Stop shimmer effect if it's still running
        if (currentTargetElement) {
          ModernTriggerUI.stopTextShimmer(currentTargetElement);
        }
        
        ModernTriggerUI.showErrorState(triggerContainer, error instanceof Error ? error.message : 'Unknown error');
      } finally {
        isProcessing = false;
        updateUIState();
      }
    }

    // Update UI state based on current conditions
    function updateUIState() {
      if (!triggerContainer) return;

      const hasRefinedText = currentTargetElement 
        ? AdvancedTextInserter.hasHistory(currentTargetElement)
        : false;

      ModernTriggerUI.updateTriggerState(triggerContainer, {
        isProcessing,
        hasRefinedText,
        showBackButton: hasRefinedText,
        showRedoButton: hasRefinedText,
        currentPersona: 'Auto Detect' // Will be updated by persona monitoring
      });
    }

    // Smart control panel management with intelligent timing
    let controlPanelTimer: NodeJS.Timeout | null = null;
    let isUserInteracting = false;
    let lastActionTime = 0;

    function showControlPanelBriefly() {
      if (!triggerContainer) return;
      
      const trigger = triggerContainer.querySelector('.superprompt-trigger-icon');
      if (trigger) {
        trigger.classList.remove('hide-controls');
        trigger.classList.add('show-controls');
        
        console.log('📱 Control panel shown (brief mode)');
        
        // Only set timer if we're not in professional timing mode
        if (!messageSendListeners) {
          // Clear any existing timer
          if (controlPanelTimer) {
            clearTimeout(controlPanelTimer);
            controlPanelTimer = null;
          }
          
          // Professional timing: Only auto-hide if no user interaction and no message send detection
          controlPanelTimer = setTimeout(() => {
            if (!isUserInteracting && !messageSendListeners) {
              console.log('📱 Control panel auto-hide (brief mode)');
              hideControlPanelGracefully();
            }
          }, 5000); // 5 seconds for brief mode
        } else {
          console.log('📱 Professional timing active - not setting brief timer');
        }
      }
    }

    function hideControlPanelWithDelay() {
      if (!triggerContainer) return;
      
      const trigger = triggerContainer.querySelector('.superprompt-trigger-icon');
      if (trigger) {
        lastActionTime = Date.now();
        
        // Show success feedback briefly, then hide
        setTimeout(() => {
          hideControlPanelGracefully();
        }, 1500); // 1.5s to see the result
      }
    }

    function hideControlPanelGracefully() {
      if (!triggerContainer) return;
      
      const trigger = triggerContainer.querySelector('.superprompt-trigger-icon');
      if (trigger) {
        trigger.classList.remove('show-controls');
        trigger.classList.add('hide-controls');
        
        // Clean up hide class after animation
        setTimeout(() => {
          trigger.classList.remove('hide-controls');
        }, 600);
      }
    }

    // Professional message send detection for hiding control panel
    function setupMessageSendDetection() {
      if (!currentTargetElement) return;

      console.log('🎯 Setting up professional message send detection');

      // Remove any existing listeners to prevent duplicates
      cleanupMessageSendListeners();

      // Listen for Enter key press on the current input element
      const enterKeyListener = (e: Event) => {
        const keyEvent = e as KeyboardEvent;
        if (keyEvent.key === 'Enter' && !keyEvent.shiftKey) {
          console.log('📱 Enter key detected - hiding control panel');
          hideControlPanelGracefully();
          cleanupMessageSendListeners();
        }
      };

      // Listen for send button clicks (multiple possible selectors)
      const sendButtonSelectors = [
        'button[data-testid="send-button"]',
        'button[type="submit"]',
        'button[aria-label*="send" i]',
        'button[title*="send" i]',
        '[role="button"][aria-label*="send" i]',
        '.send-button',
        '[data-testid="frictionlessSubmit"]', // ChatGPT specific
        'button:has(svg path[d*="M2.01 21L23 12"])' // Send icon pattern
      ];

      const clickListener = (e: Event) => {
        const target = e.target as HTMLElement;
        
        // Check if clicked element is a send button
        const isSendButton = sendButtonSelectors.some(selector => {
          try {
            return target.matches(selector) || target.closest(selector);
          } catch {
            return false;
          }
        });

        if (isSendButton) {
          console.log('📱 Send button clicked - hiding control panel');
          hideControlPanelGracefully();
          cleanupMessageSendListeners();
        }
      };

      // Add listeners
      currentTargetElement.addEventListener('keydown', enterKeyListener);
      document.addEventListener('click', clickListener);

      // Store listeners for cleanup
      messageSendListeners = {
        enterKeyListener,
        clickListener,
        element: currentTargetElement
      };

      // Auto-cleanup after 5 minutes to prevent memory leaks
      setTimeout(() => {
        cleanupMessageSendListeners();
      }, 300000);
    }

    // Cleanup message send listeners
    let messageSendListeners: {
      enterKeyListener?: (e: Event) => void;
      clickListener?: (e: Event) => void;
      element?: Element;
    } | null = null;

    function cleanupMessageSendListeners() {
      if (messageSendListeners) {
        if (messageSendListeners.enterKeyListener && messageSendListeners.element) {
          messageSendListeners.element.removeEventListener('keydown', messageSendListeners.enterKeyListener);
        }
        if (messageSendListeners.clickListener) {
          document.removeEventListener('click', messageSendListeners.clickListener);
        }
        messageSendListeners = null;
        console.log('🧹 Message send listeners cleaned up');
      }
    }

    // Enhanced control panel interaction tracking
    function setupControlPanelInteractionTracking() {
      if (!triggerContainer) return;

      const controlPanel = triggerContainer.querySelector('.superprompt-control-panel');
      const trigger = triggerContainer.querySelector('.superprompt-trigger-icon');
      
      if (controlPanel && trigger) {
        // Track mouse enter/leave on control panel
        controlPanel.addEventListener('mouseenter', () => {
          isUserInteracting = true;
          if (controlPanelTimer) {
            clearTimeout(controlPanelTimer);
            controlPanelTimer = null;
          }
        });

        controlPanel.addEventListener('mouseleave', () => {
          isUserInteracting = false;
          // Professional timing: Only hide if no message send detection active
          if (!messageSendListeners) {
            controlPanelTimer = setTimeout(() => {
              hideControlPanelGracefully();
            }, 2000);
          } else {
            console.log('📱 Professional timing active - not auto-hiding on mouse leave');
          }
        });

        // Show controls on trigger hover (only if refined text exists)
        trigger.addEventListener('mouseenter', () => {
          const hasRefinedText = currentTargetElement 
            ? AdvancedTextInserter.hasHistory(currentTargetElement)
            : false;
          
          if (hasRefinedText) {
            // Clear any hide timer
            if (controlPanelTimer) {
              clearTimeout(controlPanelTimer);
              controlPanelTimer = null;
            }
            
            // Show controls with slight delay to avoid accidental triggers
            setTimeout(() => {
              if (trigger.matches(':hover')) { // Still hovering
                showControlPanelBriefly();
              }
            }, 200);
          }
        });

        // Hide controls when leaving trigger (with delay)
        trigger.addEventListener('mouseleave', () => {
          if (!isUserInteracting && !messageSendListeners) {
            controlPanelTimer = setTimeout(() => {
              hideControlPanelGracefully();
            }, 800); // 0.8s delay to allow moving to control panel
          } else if (messageSendListeners) {
            console.log('📱 Professional timing active - keeping controls visible');
          }
        });
      }
    }

    // Show controls immediately after successful refinement with professional timing
    function showControlsAfterRefinement() {
      if (!triggerContainer) return;
      
      console.log('🎯 Starting professional timing sequence');
      
      // Show controls immediately after refinement success
      showControlPanelBriefly();
      
      // Setup professional timing - stay visible until user sends message
      setupMessageSendDetection();
      
      // Clear any conflicting timers from interaction tracking
      if (controlPanelTimer) {
        clearTimeout(controlPanelTimer);
        controlPanelTimer = null;
      }
      
      // Fallback auto-hide after 30 seconds if no interaction detected
      controlPanelTimer = setTimeout(() => {
        if (!isUserInteracting && messageSendListeners) {
          console.log('📱 Professional timing: 30s timeout reached - hiding control panel');
          hideControlPanelGracefully();
          cleanupMessageSendListeners();
        }
      }, 30000); // Much longer timeout for professional UX
    }

    // Handle storage changes to update persona indicator
    chrome.storage.onChanged.addListener((changes, namespace) => {
      if (namespace === 'local' && changes['personas-storage']) {
        console.log('📡 Persona storage changed, updating UI');
        updateUIState();
      }
    });

    // Cleanup function
    function cleanup() {
      console.log('🧹 Cleaning up Global Trigger...');
      
      // Clear any active timers
      if (controlPanelTimer) {
        clearTimeout(controlPanelTimer);
        controlPanelTimer = null;
      }
      
      // Clean up message send listeners
      cleanupMessageSendListeners();
      
      if (currentTargetElement) {
        AdvancedTextInserter.clearHistory(currentTargetElement);
      }
      
      ModernTriggerUI.cleanup();
      document.body.removeAttribute('data-superprompt-trigger');
      triggerContainer = null;
      
      console.log('✅ Cleanup completed');
    }

    // Initialize - check if this site is enabled
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', checkIfEnabled);
    } else {
      // DOM is already ready
      setTimeout(checkIfEnabled, 100);
    }

    // Cleanup on page unload
    window.addEventListener('beforeunload', cleanup);

    // Return cleanup function for WXT
    return cleanup;
  }
});
