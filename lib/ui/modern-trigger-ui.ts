/**
 * Global Trigger UI for Prompt Engineering
 * 
 * Designed specifically for refining user prompts for LLMs with clean,
 * minimal interface and intuitive controls.
 */

export interface TriggerState {
  isProcessing: boolean;
  hasRefinedText: boolean;
  showBackButton: boolean;
  showRedoButton: boolean;
  currentPersona?: string;
}

/**
 * UI manager for Global Trigger optimized for prompt engineering
 */
export class ModernTriggerUI {
  private static readonly ANIMATION_DURATION = 300;
  private static readonly PROCESSING_ANIMATION_DURATION = 2000;
  
  /**
   * Create and inject styles optimized for prompt engineering workflow
   */
  static injectStyles(): void {
    if (document.getElementById('superprompt-classic-styles')) return;

    const styles = `
      /* Global Trigger for Prompt Engineering */
      .superprompt-trigger-container {
        position: fixed;
        z-index: 2147483647;
        cursor: move;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s cubic-bezier(0.25, 1, 0.5, 1);
        pointer-events: auto;
        width: 44px;
        height: 44px;
        transform: none !important;
        margin: 0;
        padding: 0;
        top: 50%;
        right: 12px; /* Added space from border */
        margin-top: -22px;
      }

      .superprompt-trigger-icon {
        width: 100%;
        height: 100%;
        border-radius: 8px;
        background-color: #ffffff;
        box-shadow: 0 3px 12px rgba(0, 0, 0, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: transform 0.2s ease, 
                    box-shadow 0.2s ease,
                    background-color 0.2s ease;
        overflow: visible;
        border: 1px solid hsl(221.2, 83.2%, 53.3%, 0.3);
        margin: 0;
        padding: 0;
        position: relative;
      }

      .superprompt-trigger-icon:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3);
        background-color: hsl(210, 40%, 98%);
        border-color: hsl(221.2, 83.2%, 53.3%, 0.5);
      }

      .superprompt-trigger-icon.dragging {
        cursor: grabbing;
        transform: scale(1.1);
        background-color: hsl(210, 40%, 96.1%);
        box-shadow: 0 5px 16px hsl(221.2, 83.2%, 53.3%, 0.4);
        border-color: hsl(221.2, 83.2%, 53.3%, 0.7);
      }

      .superprompt-trigger-icon img {
        width: 32px;
        height: 32px;
        object-fit: contain;
        display: block;
        transition: transform 0.2s ease;
        margin: 0;
        padding: 0;
      }

      .superprompt-trigger-icon:hover img {
        transform: scale(1.05);
      }

      /* Grip Icon for dragging */
      .superprompt-grip-icon {
        position: absolute;
        top: -8px;
        right: -8px;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background-color: hsl(221.2, 83.2%, 53.3%);
        border: 2px solid white;
        display: none;
        z-index: 3;
        box-shadow: 0 0 8px rgba(0, 0, 0, 0.4);
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        color: white;
        align-items: center;
        justify-content: center;
        cursor: grab;
        pointer-events: auto;
      }

      .superprompt-grip-icon svg {
        width: 16px;
        height: 16px;
        stroke: white;
        stroke-width: 2.5;
        pointer-events: none;
      }

      .superprompt-trigger-icon:hover .superprompt-grip-icon {
        display: flex;
        transform: scale(1.1);
      }

      .superprompt-trigger-icon.dragging .superprompt-grip-icon {
        display: flex;
        transform: scale(1.2);
        box-shadow: 0 0 10px hsl(221.2, 83.2%, 53.3%, 0.6);
        cursor: grabbing;
      }

      /* Border indicator with proper spacing */
      .superprompt-border-indicator {
        position: fixed;
        display: none;
        background-color: hsl(221.2, 83.2%, 53.3%, 0.6);
        z-index: 2147483646;
        pointer-events: none;
        transition: all 0.2s ease-out;
        opacity: 0;
        top: 0;
        height: 100vh;
        width: 6px;
      }

      .superprompt-border-indicator.right {
        right: 0;
        border-radius: 0;
      }

      .superprompt-border-indicator.active {
        opacity: 0.9;
      }

      .superprompt-border-indicator.highlight {
        background-color: hsl(221.2, 83.2%, 53.3%);
        box-shadow: 0 0 10px hsl(221.2, 83.2%, 53.3%, 0.7);
        width: 6px;
        opacity: 1;
      }

      .superprompt-trigger-icon.clicked {
        transform: scale(0.95);
        background-color: hsl(210, 40%, 96.1%);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        border-color: hsl(221.2, 83.2%, 53.3%, 0.5);
      }

      /* Processing animation for prompt refinement */
      .superprompt-trigger-icon.processing {
        animation: pulse-refine 1.5s ease-in-out infinite;
        background-color: hsl(210, 40%, 98%);
        border-color: hsl(221.2, 83.2%, 53.3%, 0.8);
        box-shadow: 0 4px 16px hsl(221.2, 83.2%, 53.3%, 0.6);
      }

      @keyframes pulse-refine {
        0% {
          box-shadow: 0 4px 16px hsl(221.2, 83.2%, 53.3%, 0.6);
          transform: scale(1);
        }
        50% {
          box-shadow: 0 6px 20px hsl(221.2, 83.2%, 53.3%, 0.8), 0 0 15px hsl(221.2, 83.2%, 53.3%, 0.6);
          transform: scale(1.05);
        }
        100% {
          box-shadow: 0 4px 16px hsl(221.2, 83.2%, 53.3%, 0.6);
          transform: scale(1);
        }
      }

      /* Redesigned Control Buttons - Smart Sliding Behavior */
      .superprompt-control-panel {
        position: absolute;
        left: -15px; /* Start very close to trigger */
        top: 50%;
        transform: translateY(-50%) translateX(0);
        display: flex;
        align-items: center;
        gap: 8px;
        background: white;
        border: 1px solid hsl(221.2, 83.2%, 53.3%, 0.2);
        border-radius: 8px;
        padding: 4px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 2;
        pointer-events: auto;
        opacity: 0;
        visibility: hidden;
        transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        transform-origin: right center;
        scale: 0.85;
      }

      /* Only show when refined and user hovers trigger (intentional interaction) */
      .superprompt-trigger-icon.has-refined:hover .superprompt-control-panel {
        opacity: 1;
        visibility: visible;
        transform: translateY(-50%) translateX(-75px);
        scale: 1;
        transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      }

      /* Show immediately when refined text exists and user shows intent */
      .superprompt-trigger-icon.has-refined.show-controls .superprompt-control-panel {
        opacity: 1;
        visibility: visible;
        transform: translateY(-50%) translateX(-75px);
        scale: 1;
        transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      }

      /* Hide with delay after action */
      .superprompt-trigger-icon.has-refined.hide-controls .superprompt-control-panel {
        opacity: 0;
        visibility: hidden;
        transform: translateY(-50%) translateX(-20px);
        scale: 0.9;
        transition: all 0.6s cubic-bezier(0.55, 0.06, 0.68, 0.19);
      }

      .superprompt-control-btn {
        width: 34px;
        height: 34px;
        border-radius: 7px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        background: transparent;
        color: hsl(215.4, 16.3%, 46.9%);
        position: relative;
      }

      .superprompt-control-btn:hover {
        background: hsl(210, 40%, 96.1%);
        color: hsl(221.2, 83.2%, 53.3%);
        transform: scale(1.08);
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
      }

      .superprompt-control-btn:active {
        transform: scale(0.92);
        transition: all 0.1s ease;
      }

      .superprompt-control-btn svg {
        width: 16px;
        height: 16px;
        stroke: currentColor;
        stroke-width: 2;
        transition: transform 0.25s ease;
      }

      .superprompt-control-btn:hover svg {
        transform: scale(1.05);
      }

      .superprompt-control-btn.restore {
        color: #6b7280;
      }

      .superprompt-control-btn.restore:hover {
        background: #f3f4f6;
        color: #4b5563;
      }

      .superprompt-control-btn.undo {
        color: #10b981;
      }

      .superprompt-control-btn.undo:hover {
        background: #ecfdf5;
        color: #059669;
      }

      /* Control buttons use native browser tooltips only */

      /* No custom tooltips - using native browser tooltips only */

      /* Mobile optimizations for prompt engineering */
      @media (max-width: 768px) {
        .superprompt-trigger-container {
          right: 8px; /* Less space on mobile */
        }
        
        .superprompt-trigger-icon {
          width: 48px;
          height: 48px;
        }
        
        .superprompt-trigger-icon img {
          width: 36px;
          height: 36px;
        }

        .superprompt-control-panel {
          left: -12px; /* Start closer on mobile */
        }

        .superprompt-trigger-icon.has-refined:hover .superprompt-control-panel,
        .superprompt-trigger-icon.has-refined.show-controls .superprompt-control-panel {
          transform: translateY(-50%) translateX(-65px);
        }

        .superprompt-trigger-icon.has-refined.hide-controls .superprompt-control-panel {
          transform: translateY(-50%) translateX(-15px);
        }
      }
    `;

    const styleSheet = document.createElement('style');
    styleSheet.id = 'superprompt-classic-styles';
    styleSheet.textContent = styles;
    document.head.appendChild(styleSheet);
  }

  /**
   * Create trigger element optimized for prompt engineering
   */
  static createTriggerElement(): HTMLElement {
    const container = document.createElement('div');
    container.className = 'superprompt-trigger-container';

    const iconUrl = chrome.runtime.getURL('icon.png');

    container.innerHTML = `
      <div class="superprompt-trigger-icon" title="Double-click to refine prompt">
        <img src="${iconUrl}" alt="SuperPrompt" />
        
        <!-- Grip handle -->
        <div class="superprompt-grip-icon" title="Drag to move">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="9" cy="12" r="1"></circle>
            <circle cx="9" cy="5" r="1"></circle>
            <circle cx="9" cy="19" r="1"></circle>
            <circle cx="15" cy="12" r="1"></circle>
            <circle cx="15" cy="5" r="1"></circle>
            <circle cx="15" cy="19" r="1"></circle>
          </svg>
        </div>
        
        <!-- Clean control panel -->
        <div class="superprompt-control-panel">
          <button class="superprompt-control-btn restore" title="Back to original prompt" data-action="restore">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="m15 18-6-6 6-6"></path>
            </svg>
          </button>
          <button class="superprompt-control-btn undo" title="Back to refined prompt" data-action="undo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          </button>
        </div>
        

      </div>
      
      <!-- Border indicator -->
      <div class="superprompt-border-indicator right"></div>
    `;

    // Add event listeners for control buttons
    const controlPanel = container.querySelector('.superprompt-control-panel');
    if (controlPanel) {
      controlPanel.addEventListener('click', (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
        
        const target = e.target as HTMLElement;
        const button = target.closest('.superprompt-control-btn') as HTMLElement;
        
        if (button) {
          const action = button.getAttribute('data-action');
          
          // Dispatch custom event for the content script to handle
          const customEvent = new CustomEvent('superprompt-control-action', {
            detail: { action },
            bubbles: true
          });
          
          document.dispatchEvent(customEvent);
        }
      });
    }

    return container;
  }

  /**
   * Update trigger state for prompt engineering workflow
   */
  static updateTriggerState(element: HTMLElement, state: TriggerState): void {
    const trigger = element.querySelector('.superprompt-trigger-icon') as HTMLElement;

    if (!trigger) return;

    // Update trigger appearance
    trigger.classList.toggle('processing', state.isProcessing);
    trigger.classList.toggle('has-refined', state.hasRefinedText);
    
    // Update native tooltip for prompt engineering context
    if (state.isProcessing) {
      trigger.title = 'Refining prompt...';
    } else if (state.hasRefinedText) {
      trigger.title = 'Prompt refined! Double-click for more or hover for controls';
    } else {
      trigger.title = 'Double-click to refine prompt';
    }
  }

  /**
   * Show success animation
   */
  static triggerSuccessAnimation(element: HTMLElement): void {
    const trigger = element.querySelector('.superprompt-trigger-icon') as HTMLElement;
    if (!trigger) return;

    trigger.classList.remove('processing');
    
    // Quick success flash
    trigger.style.backgroundColor = '#ecfdf5';
    trigger.style.borderColor = 'rgba(16, 185, 129, 0.5)';
    
    setTimeout(() => {
      trigger.style.backgroundColor = '';
      trigger.style.borderColor = '';
    }, 600);
  }

  /**
   * Show error state
   */
  static showErrorState(element: HTMLElement, message?: string): void {
    const trigger = element.querySelector('.superprompt-trigger-icon') as HTMLElement;
    if (!trigger) return;

    trigger.classList.remove('processing');
    
    // Error flash
    trigger.style.backgroundColor = '#fef2f2';
    trigger.style.borderColor = 'rgba(239, 68, 68, 0.5)';
    
    setTimeout(() => {
      trigger.style.backgroundColor = '';
      trigger.style.borderColor = '';
    }, 500);
  }

  /**
   * REMOVED: No more toast notifications
   */
  static showToast(message: string, type: 'success' | 'error' | 'info' = 'info'): void {
    // Toast functionality removed - no more distracting notifications
  }

  /**
   * Setup drag functionality with proper border spacing
   */
  static setupDragFunctionality(container: HTMLElement): void {
    const trigger = container.querySelector('.superprompt-trigger-icon') as HTMLElement;
    const gripIcon = container.querySelector('.superprompt-grip-icon') as HTMLElement;
    const borderIndicator = container.querySelector('.superprompt-border-indicator') as HTMLElement;
    
    if (!trigger || !gripIcon) return;

    let isDragging = false;
    let dragOffset = { x: 0, y: 0 };

    function handleMouseDown(e: MouseEvent) {
      if (e.button !== 0) return;
      if (!e.target || !(e.target as HTMLElement).closest('.superprompt-grip-icon')) return;
      
      isDragging = true;
      trigger.classList.add('dragging');
      
      const rect = container.getBoundingClientRect();
      dragOffset.x = e.clientX - rect.left;
      dragOffset.y = e.clientY - rect.top;

      document.addEventListener('mousemove', handleDrag);
      document.addEventListener('mouseup', handleDragEnd);
      e.preventDefault();
      e.stopPropagation();
    }

    function handleDrag(e: MouseEvent) {
      if (!isDragging) return;

      const x = e.clientX - dragOffset.x;
      const y = e.clientY - dragOffset.y;

      const maxX = window.innerWidth - 44;
      const maxY = window.innerHeight - 44;
      const constrainedX = Math.max(0, Math.min(maxX, x));
      const constrainedY = Math.max(0, Math.min(maxY, y));

      container.style.left = constrainedX + 'px';
      container.style.top = constrainedY + 'px';
      container.style.right = 'auto';

      // Show border indicator when near right edge
      if (borderIndicator) {
        if (constrainedX > window.innerWidth - 80) {
          borderIndicator.classList.add('active');
          borderIndicator.style.display = 'block';
        } else {
          borderIndicator.classList.remove('active');
          borderIndicator.style.display = 'none';
        }
      }
    }

    function handleDragEnd(e: MouseEvent) {
      if (!isDragging) return;
      
      isDragging = false;
      trigger.classList.remove('dragging');
      
      // Snap to right edge with proper spacing
      const rect = container.getBoundingClientRect();
      if (rect.right > window.innerWidth - 60) {
        container.style.right = '12px'; // Maintains spacing from border
        container.style.left = 'auto';
        
        if (borderIndicator) {
          borderIndicator.classList.add('highlight');
          setTimeout(() => {
            borderIndicator.classList.remove('highlight', 'active');
            borderIndicator.style.display = 'none';
          }, 300);
        }
      }
      
      document.removeEventListener('mousemove', handleDrag);
      document.removeEventListener('mouseup', handleDragEnd);
    }

    trigger.addEventListener('mousedown', handleMouseDown);
  }

  /**
   * Cleanup function
   */
  static cleanup(): void {
    const existingStyles = document.getElementById('superprompt-classic-styles');
    if (existingStyles) {
      existingStyles.remove();
    }

    const existingContainers = document.querySelectorAll('.superprompt-trigger-container');
    existingContainers.forEach(container => container.remove());

    const existingIndicators = document.querySelectorAll('.superprompt-border-indicator');
    existingIndicators.forEach(indicator => indicator.remove());
  }
} 