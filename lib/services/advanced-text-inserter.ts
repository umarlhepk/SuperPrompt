/**
 * Advanced Text Insertion Service
 * 
 * Provides reliable text insertion across multiple web frameworks with modern UI/UX
 * including undo/redo functionality and visual feedback.
 */

export interface InsertionResult {
  success: boolean;
  error?: string;
  framework?: string;
  method?: string;
  element?: Element;
}

export interface TextInsertionHistory {
  originalText: string;
  lastRefinedText: string;
  timestamp: number;
  element: Element;
}

interface InsertionMethod {
  name: string;
  execute: (element: Element, text: string) => Promise<InsertionResult>;
}

/**
 * Advanced text insertion system with simple two-state history (Original + Last Refined)
 */
export class AdvancedTextInserter {
  private static insertionHistory: Map<Element, TextInsertionHistory> = new Map();

  /**
   * Main text insertion method with simple history tracking
   */
  static async insertText(element: Element, text: string, originalText: string): Promise<InsertionResult> {
    console.log('🔧 === ADVANCED TEXT INSERTION ===');
    console.log('🎯 Target element:', element);
    console.log('📝 Text to insert:', `"${text}"`);
    console.log('📋 Original text:', `"${originalText}"`);

    try {
      // Validate element
      if (!this.validateElement(element)) {
        throw new Error('Invalid or inaccessible element');
      }

      // Detect framework and element type
      const framework = this.detectFramework(element);
      const elementType = this.getElementType(element);
      
      console.log('🔍 Detected framework:', framework);
      console.log('🏷️ Element type:', elementType);

      // CRITICAL: Store cache BEFORE insertion to ensure it's saved
      console.log('💾 === STORING CACHE BEFORE INSERTION ===');
      this.setHistory(element, originalText, text);
      
      // Verify cache was stored
      const storedHistory = this.insertionHistory.get(element);
      console.log('✅ Cache verification after storage:', {
        hasCache: !!storedHistory,
        originalText: storedHistory?.originalText,
        lastRefinedText: storedHistory?.lastRefinedText,
        timestamp: storedHistory?.timestamp ? new Date(storedHistory.timestamp).toLocaleTimeString() : 'N/A'
      });

      // Try insertion methods in order of reliability
      const insertionMethods = this.getInsertionMethods(framework, elementType);
      
      for (const method of insertionMethods) {
        console.log(`🔄 Trying insertion method: ${method.name}`);
        
        try {
          const result = await method.execute(element, text);
          if (result.success) {
            console.log(`✅ Insertion successful with method: ${method.name}`);
            
            // Verify insertion
            const verified = await this.verifyInsertion(element, text);
            if (verified) {
              console.log('✅ Text insertion verified');
              
              // CRITICAL: Verify cache still exists after insertion
              const finalCache = this.insertionHistory.get(element);
              console.log('🔒 Final cache verification:', {
                hasCache: !!finalCache,
                cacheMatches: finalCache?.lastRefinedText === text,
                refinedText: finalCache?.lastRefinedText?.substring(0, 50) + '...'
              });
              
              return {
                success: true,
                framework,
                method: method.name,
                element
              };
            } else {
              console.warn('⚠️ Verification failed, trying next method');
            }
          }
        } catch (methodError) {
          console.warn(`⚠️ Method ${method.name} failed:`, methodError);
        }
      }

      // Final fallback: direct value assignment with clipboard
      console.log('🔧 Attempting final fallback insertion...');
      try {
        // Try simple direct assignment
        const input = element as any;
        input.value = text;
        input.focus();
        
        // Try to set cursor position
        if (input.setSelectionRange) {
          input.setSelectionRange(text.length, text.length);
        }
        
        // Dispatch basic events
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        
        return {
          success: true,
          framework: 'fallback',
          method: 'direct-assignment',
          element
        };
      } catch (fallbackError) {
        console.error('❌ Even fallback insertion failed:', fallbackError);
        throw new Error('All insertion methods failed including fallback');
      }

    } catch (error) {
      console.error('❌ Text insertion failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        element
      };
    }
  }

  /**
   * Get appropriate insertion methods based on framework and element type
   */
  private static getInsertionMethods(framework: string, elementType: string): InsertionMethod[] {
    const methods: InsertionMethod[] = [];

    // Contenteditable-specific methods (using existing methods)
    if (elementType === 'contenteditable') {
      methods.push({
        name: 'documentCommand',
        execute: (element, text) => this.insertWithDocumentCommand(element, text)
      });
      
      methods.push({
        name: 'directValue',
        execute: (element, text) => this.insertWithDirectValue(element, text)
      });
    }

    // Framework-specific methods
    if (framework === 'react') {
      methods.push({
        name: 'reactValueTracker',
        execute: (element, text) => this.insertWithReactValueTracker(element, text)
      });
      
      methods.push({
        name: 'reactNativeSetter',
        execute: (element, text) => this.insertWithReactNativeSetter(element, text)
      });
    }

    if (framework === 'vue') {
      methods.push({
        name: 'vueBinding',
        execute: (element, text) => this.insertWithVueModel(element, text)
      });
    }

    if (framework === 'angular') {
      methods.push({
        name: 'angularBinding',
        execute: (element, text) => this.insertWithAngularModel(element, text)
      });
    }

    // Universal fallback methods
    methods.push({
      name: 'nativeProperty',
      execute: (element, text) => this.insertWithNativeProperty(element, text)
    });

    methods.push({
      name: 'simulatedInput',
      execute: (element, text) => this.insertWithDirectValue(element, text)
    });

    methods.push({
      name: 'documentExecCommand',
      execute: (element, text) => this.insertWithDocumentCommand(element, text)
    });

    return methods;
  }

  /**
   * React-specific insertion using value tracker
   */
  private static async insertWithReactValueTracker(element: Element, text: string): Promise<InsertionResult> {
    const inputElement = element as any;
    
    if (!inputElement._valueTracker) {
      throw new Error('React value tracker not found');
    }

    // Clear the value tracker
    inputElement._valueTracker.setValue('');
    
    // Set the new value
    inputElement.value = text;
    
    // Focus and trigger events
    inputElement.focus();
    inputElement.setSelectionRange(text.length, text.length);
    
    // Trigger React events
    const events = [
      new Event('input', { bubbles: true, cancelable: true }),
      new Event('change', { bubbles: true, cancelable: true })
    ];
    
    events.forEach(event => inputElement.dispatchEvent(event));
    
    return { success: true };
  }

  /**
   * React-specific insertion using native property setter
   */
  private static async insertWithReactNativeSetter(element: Element, text: string): Promise<InsertionResult> {
    const inputElement = element as HTMLInputElement | HTMLTextAreaElement;
    
    // Get native property descriptor
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value'
    )?.set;
    
    const nativeTextAreaValueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set;

    // Use appropriate setter
    if (inputElement instanceof HTMLInputElement && nativeInputValueSetter) {
      nativeInputValueSetter.call(inputElement, text);
    } else if (inputElement instanceof HTMLTextAreaElement && nativeTextAreaValueSetter) {
      nativeTextAreaValueSetter.call(inputElement, text);
    } else {
      throw new Error('Native setter not available');
    }

    // Focus and set cursor
    inputElement.focus();
    inputElement.setSelectionRange(text.length, text.length);

    // Trigger events
    inputElement.dispatchEvent(new Event('input', { bubbles: true }));
    inputElement.dispatchEvent(new Event('change', { bubbles: true }));

    return { success: true };
  }

  /**
   * Vue-specific insertion
   */
  private static async insertWithVueModel(element: Element, text: string): Promise<InsertionResult> {
    const vueElement = element as any;
    
    if (!vueElement.__vue__) {
      throw new Error('Vue instance not found');
    }

    // Set value through Vue
    vueElement.value = text;
    
    // Trigger Vue events
    vueElement.dispatchEvent(new Event('input', { bubbles: true }));
    vueElement.dispatchEvent(new Event('change', { bubbles: true }));

    return { success: true };
  }

  /**
   * Angular-specific insertion
   */
  private static async insertWithAngularModel(element: Element, text: string): Promise<InsertionResult> {
    const angularElement = element as any;
    
    // Set value
    angularElement.value = text;
    
    // Focus and set cursor
    angularElement.focus();
    if (angularElement.setSelectionRange) {
      angularElement.setSelectionRange(text.length, text.length);
    }

    // Trigger Angular events
    const events = [
      new Event('input', { bubbles: true }),
      new Event('change', { bubbles: true }),
      new Event('blur', { bubbles: true })
    ];
    
    events.forEach(event => angularElement.dispatchEvent(event));

    return { success: true };
  }

  /**
   * Universal insertion using native property
   */
  private static async insertWithNativeProperty(element: Element, text: string): Promise<InsertionResult> {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      const descriptor = Object.getOwnPropertyDescriptor(element, 'value') ||
                        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value');
      
      if (descriptor && descriptor.set) {
        descriptor.set.call(element, text);
      } else {
        element.value = text;
      }
      
      element.focus();
      element.setSelectionRange(text.length, text.length);
      
    } else if (element.hasAttribute('contenteditable')) {
      const editableElement = element as HTMLElement;
      editableElement.textContent = text;
      editableElement.focus();
      
      // Set cursor to end
      const range = document.createRange();
      const selection = window.getSelection();
      if (selection && range) {
        range.selectNodeContents(editableElement);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } else {
      throw new Error('Unsupported element type');
    }

    // Trigger only necessary events, avoid key events that might trigger submit
    const events = [
      new Event('focus', { bubbles: true }),
      new Event('input', { bubbles: true }),
      new Event('change', { bubbles: true })
    ];
    
    events.forEach(event => {
      try {
        element.dispatchEvent(event);
      } catch (error) {
        console.warn('Event dispatch failed:', error);
      }
    });

    return { success: true };
  }

  /**
   * Direct value assignment (fallback)
   */
  private static async insertWithDirectValue(element: Element, text: string): Promise<InsertionResult> {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      element.value = text;
      element.focus();
    } else if (element.hasAttribute('contenteditable')) {
      (element as HTMLElement).textContent = text;
      (element as HTMLElement).focus();
    } else {
      throw new Error('Direct value assignment not supported');
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    return { success: true };
  }

  /**
   * Document command insertion (for contenteditable)
   */
  private static async insertWithDocumentCommand(element: Element, text: string): Promise<InsertionResult> {
    if (!element.hasAttribute('contenteditable')) {
      throw new Error('Document command only works with contenteditable');
    }

    (element as HTMLElement).focus();
    
    // Select all content
    document.execCommand('selectAll', false);
    
    // Insert text
    const success = document.execCommand('insertText', false, text);
    
    if (!success) {
      throw new Error('Document command failed');
    }

    return { success: true };
  }

  /**
   * Verify that text was actually inserted
   */
  private static async verifyInsertion(element: Element, expectedText: string): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        try {
          let currentValue = '';
          
          if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
            currentValue = element.value;
          } else if (element.hasAttribute('contenteditable')) {
            currentValue = element.textContent || '';
          }
          
          const matches = currentValue === expectedText;
          console.log('🔍 Verification:', {
            expected: expectedText,
            actual: currentValue,
            matches
          });
          
          resolve(matches);
        } catch (error) {
          console.warn('Verification error:', error);
          resolve(false);
        }
      }, 100);
    });
  }

  /**
   * Restore original text (go back to original prompt)
   */
  static async restoreOriginalText(element: Element): Promise<InsertionResult> {
    console.log('🔄 === RESTORING ORIGINAL TEXT ===');
    
    const history = this.insertionHistory.get(element);
    if (!history) {
      console.warn('⚠️ No history found for element');
      return { success: false, error: 'No history available' };
    }

    console.log('📋 Restoring original text:', `"${history.originalText}"`);

    // Insert original text without updating history
    const insertionMethods = this.getInsertionMethods(
      this.detectFramework(element), 
      this.getElementType(element)
    );
    
    for (const method of insertionMethods) {
      try {
        const result = await method.execute(element, history.originalText);
        if (result.success) {
          console.log('✅ Original text restored');
          return { success: true, framework: result.framework, method: result.method };
        }
      } catch (error) {
        console.warn(`Method ${method.name} failed:`, error);
      }
    }

    return { success: false, error: 'All restore methods failed' };
  }

  /**
   * Restore last refined text (go back to refined prompt)
   */
  static async restoreRefinedText(element: Element): Promise<InsertionResult> {
    console.log('🔄 === RESTORING REFINED TEXT ===');
    console.log('🎯 Target element:', element);
    console.log('📊 Total cached elements:', this.insertionHistory.size);
    
    // Deep cache inspection
    console.log('🔍 All cached elements:');
    this.insertionHistory.forEach((history, cachedElement, index) => {
      console.log(`  ${index}: Element matches: ${cachedElement === element}, refined text: "${history.lastRefinedText?.substring(0, 30)}..."`);
    });
    
    const history = this.insertionHistory.get(element);
    if (!history) {
      console.error('❌ CRITICAL: No history found for this exact element');
      console.log('🔍 Element details:', {
        tagName: element.tagName,
        id: element.id,
        className: element.className,
        type: (element as any).type
      });
      
      // Try to find by element properties as fallback
      let fallbackHistory = null;
      this.insertionHistory.forEach((hist, elem) => {
        if (elem.tagName === element.tagName && 
            elem.id === element.id && 
            elem.className === element.className) {
          fallbackHistory = hist;
          console.log('🔄 Found fallback history match');
        }
      });
      
      if (!fallbackHistory) {
        return { success: false, error: 'No history available for this element' };
      } else {
        // Use fallback and update the map
        this.insertionHistory.set(element, fallbackHistory);
        console.log('✅ Using fallback history');
      }
    }

    const workingHistory = this.insertionHistory.get(element)!;
    
    if (!workingHistory.lastRefinedText || workingHistory.lastRefinedText.trim() === '') {
      console.error('❌ CRITICAL: No refined text in cache or refined text is empty');
      console.log('📊 Cache contents:', {
        originalText: workingHistory.originalText,
        lastRefinedText: workingHistory.lastRefinedText,
        hasRefined: !!workingHistory.lastRefinedText,
        refinedLength: workingHistory.lastRefinedText?.length || 0
      });
      return { success: false, error: 'No refined text in cache' };
    }

    console.log('✨ === CACHE FOUND - RESTORING REFINED TEXT ===');
    console.log('📊 Full cache status:', {
      originalText: `"${workingHistory.originalText}"`,
      lastRefinedText: `"${workingHistory.lastRefinedText}"`,
      timestamp: new Date(workingHistory.timestamp).toLocaleTimeString(),
      textLength: workingHistory.lastRefinedText.length
    });

    // Store the refined text in a variable to prevent any reference issues
    const refinedTextToRestore = workingHistory.lastRefinedText;
    console.log('🎯 Text to restore (secured):', `"${refinedTextToRestore}"`);

    // Insert refined text without updating history
    const framework = this.detectFramework(element);
    const elementType = this.getElementType(element);
    const insertionMethods = this.getInsertionMethods(framework, elementType);
    
    console.log('🔧 Using insertion methods:', insertionMethods.map(m => m.name));
    
    for (const method of insertionMethods) {
      console.log(`🔄 Attempting method: ${method.name}`);
      try {
        const result = await method.execute(element, refinedTextToRestore);
        if (result.success) {
          console.log(`✅ Method ${method.name} succeeded`);
          
          // Verify the insertion worked with detailed comparison
          await new Promise(resolve => setTimeout(resolve, 100)); // Small delay for frameworks
          const currentValue = this.getCurrentValue(element);
          const matches = currentValue === refinedTextToRestore;
          
          console.log('🔍 Verification details:', {
            expected: refinedTextToRestore,
            actual: currentValue,
            matches,
            expectedLength: refinedTextToRestore.length,
            actualLength: currentValue.length
          });
          
          if (matches) {
            console.log('🎉 REFINED TEXT SUCCESSFULLY RESTORED FROM CACHE!');
            return { success: true, framework, method: method.name };
          } else {
            console.warn('⚠️ Verification failed, but insertion method reported success');
            // Continue to try other methods
          }
        } else {
          console.warn(`⚠️ Method ${method.name} failed:`, result.error);
        }
      } catch (error) {
        console.warn(`⚠️ Method ${method.name} threw error:`, error);
      }
    }

    console.error('❌ ALL RESTORATION METHODS FAILED');
    return { success: false, error: 'All restore methods failed' };
  }

  /**
   * Helper methods
   */
  private static validateElement(element: Element): boolean {
    return document.contains(element) && 
           this.isElementVisible(element) && 
           this.isEditableElement(element);
  }

  private static isElementVisible(element: Element): boolean {
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return rect.width > 0 && 
           rect.height > 0 && 
           style.display !== 'none' && 
           style.visibility !== 'hidden' && 
           style.opacity !== '0';
  }

  private static isEditableElement(element: Element): boolean {
    return element instanceof HTMLInputElement || 
           element instanceof HTMLTextAreaElement ||
           element.hasAttribute('contenteditable');
  }

  private static detectFramework(element: Element): string {
    if ((element as any)._valueTracker || (element as any).__reactInternalInstance) return 'react';
    if ((element as any).__vue__ || (element as any).__VUE__) return 'vue';
    if ((element as any).ng || element.closest('[ng-app]')) return 'angular';
    return 'vanilla';
  }

  private static getElementType(element: Element): string {
    if (element instanceof HTMLInputElement) return 'input';
    if (element instanceof HTMLTextAreaElement) return 'textarea';
    if (element.hasAttribute('contenteditable')) return 'contenteditable';
    return 'unknown';
  }

  private static setHistory(element: Element, originalText: string, refinedText: string): void {
    console.log('💾 === SETTING CACHE ===');
    console.log('📝 Setting cache for element:', {
      tagName: element.tagName,
      id: element.id,
      className: element.className,
      originalText: `"${originalText}"`,
      refinedText: `"${refinedText}"`,
      refinedLength: refinedText.length
    });

    const historyEntry = {
      originalText: originalText,
      lastRefinedText: refinedText,
      timestamp: Date.now(),
      element: element
    };

    if (!this.insertionHistory.has(element)) {
      console.log('🆕 Creating new cache entry');
      this.insertionHistory.set(element, historyEntry);
    } else {
      console.log('🔄 Updating existing cache entry');
      const existingHistory = this.insertionHistory.get(element)!;
      existingHistory.originalText = originalText;
      existingHistory.lastRefinedText = refinedText;
      existingHistory.timestamp = Date.now();
    }

    // Verify the cache was set correctly
    const verification = this.insertionHistory.get(element);
    console.log('✅ Cache verification immediately after setting:', {
      hasCache: !!verification,
      storedOriginal: verification?.originalText,
      storedRefined: verification?.lastRefinedText,
      refinedMatches: verification?.lastRefinedText === refinedText,
      mapSize: this.insertionHistory.size
    });

    if (!verification || verification.lastRefinedText !== refinedText) {
      console.error('❌ CRITICAL: Cache verification failed immediately after setting!');
    } else {
      console.log('🎉 Cache successfully set and verified');
    }
  }

  /**
   * Get current value from element
   */
  private static getCurrentValue(element: Element): string {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value;
    } else if (element.hasAttribute('contenteditable')) {
      return element.textContent || '';
    }
    return '';
  }

  /**
   * Clear history for an element
   */
  static clearHistory(element: Element): void {
    this.insertionHistory.delete(element);
  }

  /**
   * Get history for debugging
   */
  static getHistory(element: Element): TextInsertionHistory {
    return this.insertionHistory.get(element) || {
      originalText: '',
      lastRefinedText: '',
      timestamp: 0,
      element
    };
  }

  /**
   * Check if there's any history available for restore
   */
  static hasHistory(element: Element): boolean {
    return this.insertionHistory.has(element);
  }

  /**
   * Get React value setter for proper value updating
   */
  private static getReactValueSetter(element: HTMLInputElement | HTMLTextAreaElement): ((value: string) => void) | null {
    try {
      // Try to get React fiber instance
      const fiberKey = Object.keys(element).find(key => key.startsWith('__reactInternalInstance') || key.startsWith('__reactFiber'));
      if (fiberKey) {
        const fiber = (element as any)[fiberKey];
        if (fiber && fiber.memoizedProps && fiber.stateNode) {
          return (value: string) => {
            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
            if (nativeInputValueSetter) {
              nativeInputValueSetter.call(element, value);
            }
          };
        }
      }

      // Try value tracker approach
      const tracker = (element as any)._valueTracker;
      if (tracker && tracker.setValue) {
        return (value: string) => tracker.setValue(value);
      }

      return null;
    } catch (error) {
      return null;
    }
  }
} 