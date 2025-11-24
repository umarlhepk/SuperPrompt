import { portkeySecureClient } from './portkey-secure-client';
import { analyzeUserInput } from '../templates/global-trigger-template';
import { ModernTriggerUI } from '../ui/modern-trigger-ui';
import { NotificationHelper } from './notification-helper';

/**
 * Advanced Global Trigger Service
 * 
 * Integrates with Persona tab system to provide context-aware text refinement
 * with advanced detection, modern UI/UX, and comprehensive error handling.
 */

export interface GlobalTriggerRefinementResult {
  originalText: string;
  refinedPrompt: string;
  success: boolean;
  error?: string;
  personaUsed?: string;
  processingTime?: number;
}

export interface TextDetectionResult {
  element: Element;
  text: string;
  elementType: 'input' | 'textarea' | 'contenteditable';
  framework?: 'react' | 'vue' | 'angular' | 'vanilla';
  confidence: number;
}

export interface RefinementHistory {
  originalText: string;
  refinedText: string;
  timestamp: number;
  personaUsed: string;
}

/**
 * Advanced text detection system that works across multiple frameworks and input types
 */
export class AdvancedTextDetector {
  private static detectionStrategies = [
    'chatGptSpecific',
    'focusedElement',
    'recentlyInteracted',
    'contentWithCursor',
    'complexContentEditable',
    'visibleInputs',
    'shadowDomElements'
  ];

  /**
   * Main detection method using multiple strategies
   */
  static async detectText(): Promise<TextDetectionResult | null> {
    console.log('🔍 === ADVANCED TEXT DETECTION ===');
    
    for (const strategy of this.detectionStrategies) {
      console.log(`📊 Trying strategy: ${strategy}`);
      
      try {
        const result = await this.executeStrategy(strategy);
        if (result) {
          console.log(`✅ Strategy "${strategy}" successful:`, result);
          return result;
        }
      } catch (error) {
        console.warn(`⚠️ Strategy "${strategy}" failed:`, error);
      }
    }
    
    console.log('❌ All detection strategies failed');
    return null;
  }

  /**
   * Execute specific detection strategy
   */
  private static async executeStrategy(strategy: string): Promise<TextDetectionResult | null> {
    switch (strategy) {
      case 'focusedElement':
        return this.detectFocusedElement();
      case 'chatGptSpecific':
        return this.detectChatGptSpecific();
      case 'recentlyInteracted':
        return this.detectRecentlyInteracted();
      case 'contentWithCursor':
        return this.detectContentWithCursor();
      case 'complexContentEditable':
        return this.detectComplexContentEditable();
      case 'visibleInputs':
        return this.detectVisibleInputs();
      case 'shadowDomElements':
        return this.detectShadowDomElements();
      default:
        return null;
    }
  }

  /**
   * Strategy 1: Currently focused element
   */
  private static detectFocusedElement(): TextDetectionResult | null {
    const activeElement = document.activeElement;
    if (!activeElement || !this.isEditableElement(activeElement)) {
      return null;
    }

    const text = this.extractText(activeElement);
    if (!text.trim()) return null;

    return {
      element: activeElement,
      text,
      elementType: this.getElementType(activeElement),
      framework: this.detectFramework(activeElement),
      confidence: 0.9
    };
  }

  /**
   * Strategy: ChatGPT specific detection
   */
  private static detectChatGptSpecific(): TextDetectionResult | null {
    console.log('🔍 ChatGPT detection - checking current URL:', window.location.href);
    
    // Enhanced ChatGPT and AI chat interface selectors (updated for 2024)
    const chatSelectors = [
      // ChatGPT 2024 selectors
      '#prompt-textarea', // Still used sometimes
      '[data-testid="textbox"]', // Common test id
      '[data-id="root"]', // ChatGPT input wrapper
      'div[contenteditable="true"]', // Main ChatGPT input (most common now)
      'textarea[placeholder*="Message ChatGPT"]', // Updated placeholder
      'textarea[placeholder*="Send a message"]', // Alternative placeholder
      
      // Generic AI chat patterns
      'textarea[placeholder*="message"]', // Message-like textareas
      'div[contenteditable="true"][role="textbox"]', // ChatGPT style contenteditable
      'div[contenteditable="true"][data-testid]', // ContentEditable with test ID
      
      // Rich text editors
      '.ProseMirror', // ProseMirror editor (used by many chat apps)
      '[data-slate-editor="true"]', // Slate.js editor
      '.notion-text-block', // Notion-style editors
      
      // Advanced detection for modern chat UIs
      '[role="textbox"][contenteditable="true"]',
      '[aria-label*="message" i]',
      '[aria-label*="prompt" i]',
      '[aria-label*="chat" i]',
      
      // Fallback for any active contenteditable
      'div[contenteditable="true"]:not([data-placeholder=""]):not([data-placeholder="Type a message..."])',
    ];

    // Special handling for ChatGPT domain
    if (window.location.hostname.includes('chatgpt.com') || window.location.hostname.includes('openai.com')) {
      console.log('🎯 On ChatGPT domain, using enhanced detection');
      
      // Try ChatGPT-specific approaches first
      const chatGptSpecificSelectors = [
        'main textarea', // ChatGPT main textarea
        'form textarea', // Form-wrapped textarea
        '[data-testid="textbox"]',
        'div[contenteditable="true"]',
        '#prompt-textarea'
      ];
      
      for (const selector of chatGptSpecificSelectors) {
        const elements = Array.from(document.querySelectorAll(selector));
        
        for (const element of elements) {
          if (!this.isElementVisible(element)) continue;
          
          const text = this.extractText(element);
          if (!text.trim()) continue;

          console.log(`🎯 ChatGPT-specific element found with selector: ${selector}`, element);
          
          return {
            element,
            text,
            elementType: this.getElementType(element),
            framework: this.detectFramework(element),
            confidence: 0.98 // Very high confidence for ChatGPT domain
          };
        }
      }
      
      // If no text found, try to find empty but focused ChatGPT inputs
      for (const selector of chatGptSpecificSelectors) {
        const elements = Array.from(document.querySelectorAll(selector));
        
        for (const element of elements) {
          if (!this.isElementVisible(element)) continue;
          
          // Check if this is the active input (focused or recently interacted)
          if (document.activeElement === element || 
              this.hasRecentInteraction(element) ||
              element.matches(':focus') ||
              element.closest('[role="main"]')) {
            
            console.log(`🎯 ChatGPT active input found (no text): ${selector}`, element);
            
            // Return with placeholder text to indicate it's ready for input
            return {
              element,
              text: "Ready for prompt enhancement", // Placeholder text
              elementType: this.getElementType(element),
              framework: this.detectFramework(element),
              confidence: 0.95
            };
          }
        }
      }
    }

    // General AI chat detection for other sites
    for (const selector of chatSelectors) {
      const elements = Array.from(document.querySelectorAll(selector));
      
      for (const element of elements) {
        if (!this.isEditableElement(element) || !this.isElementVisible(element)) continue;
        
        const text = this.extractText(element);
        if (!text.trim()) continue;

        console.log(`🎯 AI chat element found with selector: ${selector}`);
        
        return {
          element,
          text,
          elementType: this.getElementType(element),
          framework: this.detectFramework(element),
          confidence: 0.95 // High confidence for specific selectors
        };
      }
    }

    return null;
  }

  /**
   * Strategy 2: Recently interacted elements
   */
  private static detectRecentlyInteracted(): TextDetectionResult | null {
    // Look for elements with recent user interaction
    const inputs = Array.from(document.querySelectorAll('input, textarea, [contenteditable]'));
    
    for (const input of inputs) {
      if (!this.isEditableElement(input)) continue;
      
      const text = this.extractText(input);
      if (!text.trim()) continue;

      // Check if element was recently focused or has selection
      if (this.hasRecentInteraction(input)) {
        return {
          element: input,
          text,
          elementType: this.getElementType(input),
          framework: this.detectFramework(input),
          confidence: 0.8
        };
      }
    }
    
    return null;
  }

  /**
   * Strategy 3: Content with cursor position
   */
  private static detectContentWithCursor(): TextDetectionResult | null {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;

    const range = selection.getRangeAt(0);
    const container = range.commonAncestorContainer;
    const element = container.nodeType === Node.ELEMENT_NODE 
      ? container as Element 
      : container.parentElement;

    if (!element || !this.isEditableElement(element)) return null;

    const text = this.extractText(element);
    if (!text.trim()) return null;

    return {
      element,
      text,
      elementType: this.getElementType(element),
      framework: this.detectFramework(element),
      confidence: 0.7
    };
  }

  /**
   * Strategy: Enhanced complex contenteditable detection
   */
  private static detectComplexContentEditable(): TextDetectionResult | null {
    // Look for complex contenteditable structures like rich text editors
    const contentEditables = Array.from(document.querySelectorAll('[contenteditable="true"]'));
    
    for (const element of contentEditables) {
      if (!this.isElementVisible(element)) continue;
      
      // Get text from various sources in contenteditable
      const text = this.extractComplexText(element);
      if (!text.trim()) continue;

      // Check if this looks like an active editor
      if (this.isActiveEditor(element)) {
        console.log('🎯 Complex contenteditable editor detected');
        
        return {
          element,
          text,
          elementType: 'contenteditable',
          framework: this.detectFramework(element),
          confidence: 0.85
        };
      }
    }

    return null;
  }

  /**
   * Strategy 4: Visible inputs with content
   */
  private static detectVisibleInputs(): TextDetectionResult | null {
    const inputs = Array.from(document.querySelectorAll('input, textarea, [contenteditable]'));
    
    // Sort by content length and visibility
    const candidateInputs = inputs
      .filter(input => this.isEditableElement(input) && this.isElementVisible(input))
      .map(input => ({
        element: input,
        text: this.extractText(input),
        score: this.calculateRelevanceScore(input)
      }))
      .filter(candidate => candidate.text.trim().length > 0)
      .sort((a, b) => b.score - a.score);

    if (candidateInputs.length === 0) return null;

    const best = candidateInputs[0];
    return {
      element: best.element,
      text: best.text,
      elementType: this.getElementType(best.element),
      framework: this.detectFramework(best.element),
      confidence: 0.6
    };
  }

  /**
   * Strategy 5: Shadow DOM elements
   */
  private static detectShadowDomElements(): TextDetectionResult | null {
    // Look for Shadow DOM elements (common in modern web components)
    const shadowHosts = Array.from(document.querySelectorAll('*')).filter(el => el.shadowRoot);
    
    for (const host of shadowHosts) {
      if (!host.shadowRoot) continue;
      
      const shadowInputs = Array.from(host.shadowRoot.querySelectorAll('input, textarea, [contenteditable]'));
      for (const input of shadowInputs) {
        if (!this.isEditableElement(input)) continue;
        
        const text = this.extractText(input);
        if (!text.trim()) continue;

        return {
          element: input,
          text,
          elementType: this.getElementType(input),
          framework: this.detectFramework(input),
          confidence: 0.5
        };
      }
    }
    
    return null;
  }

  /**
   * Helper methods
   */
  private static isEditableElement(element: Element): boolean {
    return element instanceof HTMLInputElement || 
           element instanceof HTMLTextAreaElement ||
           element.hasAttribute('contenteditable') ||
           element.getAttribute('contenteditable') === 'true';
  }

  private static extractText(element: Element): string {
    return this.extractComplexText(element);
  }

  private static getElementType(element: Element): 'input' | 'textarea' | 'contenteditable' {
    if (element instanceof HTMLInputElement) return 'input';
    if (element instanceof HTMLTextAreaElement) return 'textarea';
    return 'contenteditable';
  }

  private static detectFramework(element: Element): 'react' | 'vue' | 'angular' | 'vanilla' {
    // Detect framework based on element properties and DOM structure
    if ((element as any)._valueTracker || (element as any).__reactInternalInstance) return 'react';
    if ((element as any).__vue__ || (element as any).__VUE__) return 'vue';
    if ((element as any).ng || element.closest('[ng-app]')) return 'angular';
    return 'vanilla';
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

  private static hasRecentInteraction(element: Element): boolean {
    // Check for recent focus, selection, or user interaction indicators
    return document.activeElement === element || 
           (element as HTMLElement).matches(':focus') ||
           this.extractText(element).length > 0;
  }

  private static calculateRelevanceScore(element: Element): number {
    let score = 0;
    
    // Text length
    const text = this.extractText(element);
    score += Math.min(text.length / 100, 1) * 30;
    
    // Element visibility
    if (this.isElementVisible(element)) score += 20;
    
    // Recent interaction
    if (this.hasRecentInteraction(element)) score += 25;
    
    // Element position (prefer center of viewport)
    const rect = element.getBoundingClientRect();
    const centerDistance = Math.abs(rect.top - window.innerHeight / 2);
    score += Math.max(0, 25 - (centerDistance / 20));
    
    return score;
  }

  /**
   * Enhanced text extraction for complex contenteditable elements
   */
  private static extractComplexText(element: Element): string {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value;
    } else if (element.hasAttribute('contenteditable')) {
      // Try multiple text extraction methods for contenteditable
      const methods = [
        () => element.textContent || '',
        () => element.innerHTML.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
        () => {
          // For ProseMirror and similar editors
          const proseMirror = element.querySelector('.ProseMirror');
          return proseMirror ? (proseMirror.textContent || '') : '';
        },
        () => {
          // For Slate.js editors
          const slateContent = element.querySelector('[data-slate-node="text"]');
          return slateContent ? (slateContent.textContent || '') : '';
        }
      ];

      for (const method of methods) {
        try {
          const text = method();
          if (text && text.trim().length > 0) {
            return text.trim();
          }
        } catch (error) {
          continue;
        }
      }
    }
    
    return '';
  }

  /**
   * Check if contenteditable element is an active editor
   */
  private static isActiveEditor(element: Element): boolean {
    const checks = [
      // Has focus or recently had focus
      () => document.activeElement === element || element.matches(':focus-within'),
      
      // Has content
      () => this.extractComplexText(element).trim().length > 0,
      
      // Is in viewport center area (common for main editors)
      () => {
        const rect = element.getBoundingClientRect();
        const centerY = window.innerHeight / 2;
        return Math.abs(rect.top + rect.height / 2 - centerY) < window.innerHeight / 3;
      },
      
      // Has editor-like attributes or classes
      () => {
        const editorIndicators = [
          'role="textbox"',
          'data-testid',
          'prosemirror',
          'slate',
          'editor',
          'input',
          'compose'
        ];
        
        const elementStr = element.outerHTML.toLowerCase();
        return editorIndicators.some(indicator => elementStr.includes(indicator));
      }
    ];

    return checks.some(check => {
      try {
        return check();
      } catch {
        return false;
      }
    });
  }
}

/**
 * Debounce utility to prevent rapid-fire requests
 */
class DebounceManager {
  private static lastCallTime = 0;
  private static readonly DEBOUNCE_MS = 500; // 500ms debounce
  private static pendingTimeout: number | null = null;

  static shouldAllow(): boolean {
    const now = Date.now();
    const timeSinceLastCall = now - this.lastCallTime;
    
    if (timeSinceLastCall < this.DEBOUNCE_MS) {
      console.log(`⏳ Debouncing: ${this.DEBOUNCE_MS - timeSinceLastCall}ms remaining`);
      return false;
    }
    
    this.lastCallTime = now;
    return true;
  }

  static async debounce<T>(fn: () => Promise<T>): Promise<T | null> {
    if (this.pendingTimeout) {
      clearTimeout(this.pendingTimeout);
    }

    return new Promise((resolve) => {
      this.pendingTimeout = window.setTimeout(async () => {
        this.lastCallTime = Date.now();
        const result = await fn();
        resolve(result);
      }, this.DEBOUNCE_MS);
    });
  }
}

/**
 * Persona-aware refinement system
 */
export class PersonaAwareRefiner {
  /**
   * Get the current active template (persona or custom template) from storage
   */
  static async getActiveTemplate(): Promise<any> {
    try {
      // Check if chrome.storage is available
      if (!chrome?.storage?.local) {
        console.warn('Chrome storage not available, using fallback');
        return this.getFallbackTemplate();
      }

      // Check for active custom template first
      const personalizationResult = await chrome.storage.local.get(['personalization-storage']);
      const personalizationData = personalizationResult['personalization-storage'];
      
      if (personalizationData && personalizationData.state) {
        const { customTemplates, activeTemplateId } = personalizationData.state;
        
        if (activeTemplateId && Array.isArray(customTemplates)) {
          const activeTemplate = customTemplates.find((t: any) => t.id === activeTemplateId);
          if (activeTemplate) {
            return {
              id: activeTemplate.id,
              name: activeTemplate.name,
              prompt: activeTemplate.basePrompt,
              category: 'custom',
              template: activeTemplate
            };
          }
        }
      }
      
      // Fall back to selected persona
      const personaResult = await chrome.storage.local.get(['personas-storage']);
      const personasData = personaResult['personas-storage'];
      
      if (personasData && personasData.state && personasData.state.personas && Array.isArray(personasData.state.personas)) {
        const { personas, selectedPersonaId } = personasData.state;
        const selectedPersona = personas.find((p: any) => p.id === selectedPersonaId);
        if (selectedPersona) {
          return {
            id: selectedPersona.id,
            name: selectedPersona.name,
            prompt: selectedPersona.prompt,
            category: 'default'
          };
        }
        // Return first persona if selected not found
        if (personas.length > 0) {
          return {
            id: personas[0].id,
            name: personas[0].name,
            prompt: personas[0].prompt,
            category: 'default'
          };
        }
      }
    } catch (error) {
      console.warn('Could not access template storage:', error);
    }
    
    // Always return simple fallback
    return this.getFallbackTemplate();
  }

  /**
   * Get fallback template when storage is unavailable
   */
  private static getFallbackTemplate() {
    return {
      id: "auto-detect",
      name: "Auto Detect",
      prompt: "How to write this prompt in a better way",
      category: 'default'
    };
  }

  /**
   * Refine text using the selected persona with secure virtual keys
   * Now with debouncing, loading states, and better error handling
   */
  static async refineWithPersona(userInput: string): Promise<GlobalTriggerRefinementResult> {
    const startTime = Date.now();
    console.log('🎭 === PERSONA-AWARE REFINEMENT (Secure Client) ===');
    console.log('📥 Input text:', `"${userInput}"`);
    
    // Check debounce
    if (!DebounceManager.shouldAllow()) {
      console.log('⏳ Request debounced - too soon after last request');
      // Silent debounce - no notification
      return {
        originalText: userInput,
        refinedPrompt: userInput,
        success: false,
        error: 'Request debounced',
        processingTime: Date.now() - startTime
      };
    }

    // Loading state is silent (no notification)
    
    try {
      // Get active template
      const activeTemplate = await this.getActiveTemplate();
      console.log('🎭 Active template:', activeTemplate.name);
      console.log('📝 Template prompt:', activeTemplate.prompt);

      // Determine refinement target based on template
      let enhancementTarget: string;
      
      if (activeTemplate.id === "auto-detect" || !activeTemplate.prompt) {
        // Use simple template for auto-detect or when template prompt is missing
        enhancementTarget = "How to write this prompt in a better way";
      } else {
        // Use the active template's prompt for refinement
        enhancementTarget = activeTemplate.prompt;
      }

      console.log('🎯 Enhancement target:', enhancementTarget);
      console.log('🔐 Using secure client with virtual keys...');

      // Use secure client with virtual keys (non-streaming)
      const refinedPrompt = await portkeySecureClient.chatCompletion(
        [
          {
            role: 'system',
            content: `You are SuperPrompt AI, an advanced prompt optimization specialist. Your role is to transform user inputs into highly effective, clear, and actionable prompts.

CORE PRINCIPLES:
- Transform vague inputs into specific, actionable requests
- Add essential context and requirements
- Maintain the user's original intent while improving clarity
- Structure outputs for optimal AI comprehension

OUTPUT REQUIREMENTS:
- Return only the enhanced prompt, no explanations
- Maintain the user's original intent and tone
- Keep enhancements focused and avoid verbosity`
          },
          {
            role: 'user',
            content: `Enhance this prompt for ${enhancementTarget}: ${userInput}`
          }
        ],
        'gpt-4o-mini',
        0.3
      );
      
      console.log('✅ Received from secure client:', `"${refinedPrompt}"`);
      
      const processingTime = Date.now() - startTime;
      console.log('⏱️ Processing time:', processingTime + 'ms');

      // Silent success (no notification)

      return {
        originalText: userInput,
        refinedPrompt,
        success: true,
        personaUsed: activeTemplate.name,
        processingTime
      };

    } catch (error) {
      console.error('❌ Secure client refinement failed:', error);
      
      const activeTemplate = await this.getActiveTemplate();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Parse error codes from backend
      let userFriendlyMessage = '';
      let errorCode = '';

      try {
        // Try to parse error message as JSON (from ai-proxy)
        const errorData = JSON.parse(errorMessage);
        errorCode = errorData.code || '';
        userFriendlyMessage = errorData.error || errorMessage;
      } catch {
        userFriendlyMessage = errorMessage;
      }

      // Handle specific error codes from ai-proxy
      if (errorCode === 'MAINTENANCE_MODE') {
        ModernTriggerUI.showNotification("We're doing maintenance. Please try again later.", 'error');
        NotificationHelper.notifyMaintenance(); // Persistent notification
        return {
          originalText: userInput,
          refinedPrompt: userInput,
          success: false,
          error: 'System maintenance',
          personaUsed: activeTemplate.name,
          processingTime: Date.now() - startTime
        };
      }

      if (errorCode === 'RATE_LIMIT_EXCEEDED') {
        ModernTriggerUI.showNotification('Too many requests. Please wait a few seconds.', 'error');
        NotificationHelper.notifyRateLimit(); // Persistent notification
        return {
          originalText: userInput,
          refinedPrompt: userInput,
          success: false,
          error: 'Rate limit exceeded',
          personaUsed: activeTemplate.name,
          processingTime: Date.now() - startTime
        };
      }

      if (errorCode === 'QUOTA_EXCEEDED') {
        ModernTriggerUI.showNotification("You've used all your prompts for this month. Upgrade to continue.", 'error');
        
        // Extract usage details if available
        try {
          const errorData = JSON.parse(errorMessage);
          const used = errorData.details?.used || 0;
          const limit = errorData.details?.limit || 50;
          NotificationHelper.notifyQuotaExceeded(used, limit); // Persistent notification
        } catch {
          NotificationHelper.notifyQuotaExceeded(0, 50); // Fallback
        }
        
        return {
          originalText: userInput,
          refinedPrompt: userInput,
          success: false,
          error: 'Quota exceeded',
          personaUsed: activeTemplate.name,
          processingTime: Date.now() - startTime
        };
      }
      
      // Check if it's an authentication error
      if (errorMessage.includes('Not authenticated') || errorMessage.includes('please sign in') || errorMessage.includes('Invalid or expired token')) {
        console.error('❌ Authentication required - user must sign in first');
        ModernTriggerUI.showNotification('Please sign in to use prompt refinement', 'error');
        NotificationHelper.notifyAuthError(); // Persistent notification
        return {
          originalText: userInput,
          refinedPrompt: userInput,
          success: false,
          error: 'Authentication required. Please sign in to use prompt refinement.',
          personaUsed: activeTemplate.name,
          processingTime: Date.now() - startTime
        };
      }
      
      // Check if it's a Portkey API error
      if (errorMessage.includes('Portkey API error') || errorMessage.includes('Invalid API Key') || errorCode === 'AI_ERROR') {
        console.error('❌ AI service error');
        ModernTriggerUI.showNotification('AI temporarily down. Please try again in a few minutes.', 'error');
        return {
          originalText: userInput,
          refinedPrompt: userInput,
          success: false,
          error: 'AI service temporarily unavailable',
          personaUsed: activeTemplate.name,
          processingTime: Date.now() - startTime
        };
      }
      
      // Generic error fallback
      ModernTriggerUI.showNotification('Something went wrong. Please try again.', 'error');
      const fallback = this.createFallbackRefinement(userInput, activeTemplate);
      
      return {
        originalText: userInput,
        refinedPrompt: fallback,
        success: false,
        error: userFriendlyMessage || 'Unknown error',
        personaUsed: activeTemplate.name,
        processingTime: Date.now() - startTime
      };
    }
  }

  /**
   * Create fallback refinement when PortkeyAI is unavailable
   */
  private static createFallbackRefinement(userInput: string, persona: any): string {
    const trimmedInput = userInput.trim();
    
    if (persona.id === "auto-detect") {
      // Simple enhancement for auto-detect
      if (trimmedInput.length < 30) {
        return trimmedInput + '. Please provide a detailed explanation with examples and step-by-step instructions.';
      }
      return trimmedInput + ' Please provide a comprehensive and well-structured response.';
    }
    
    // Use persona-specific enhancement
    return `${trimmedInput}\n\n[Enhanced with ${persona.name} perspective: ${persona.prompt.substring(0, 100)}...]`;
  }
}

/**
 * Main Global Trigger Service with advanced features
 */
export async function refineWithGlobalTrigger(userInput: string): Promise<GlobalTriggerRefinementResult> {
  return PersonaAwareRefiner.refineWithPersona(userInput);
}

/**
 * Test the global trigger service connection
 * Note: Secure client handles connection testing internally via virtual keys
 */
export async function testGlobalTriggerService(): Promise<boolean> {
  try {
    console.log('Testing Global Trigger Service with secure client...');
    // Secure client will validate on first API call via virtual key request
    return true;
  } catch (error) {
    console.error('Global Trigger Service test failed:', error);
    return false;
  }
}

/**
 * Get service status and configuration
 */
/**
 * Debug ChatGPT detection specifically
 */
export function debugChatGptDetection() {
  console.log('🔍 === ChatGPT DEBUG DETECTION ===');
  console.log('📍 Current URL:', window.location.href);
  console.log('📍 Domain:', window.location.hostname);
  
  // Check all possible ChatGPT selectors
  const selectors = [
    'main textarea',
    'form textarea', 
    '[data-testid="textbox"]',
    'div[contenteditable="true"]',
    '#prompt-textarea',
    'textarea[placeholder*="Message ChatGPT"]',
    'textarea[placeholder*="Send a message"]',
    '[role="textbox"]'
  ];
  
  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`🔍 Selector "${selector}": found ${elements.length} elements`);
    
    elements.forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      console.log(`  Element ${i}:`, {
        visible: rect.width > 0 && rect.height > 0,
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        focused: document.activeElement === el,
        hasText: !!el.textContent?.trim(),
        rect: { w: rect.width, h: rect.height, x: rect.x, y: rect.y }
      });
    });
  });
  
  // Try the actual detection
  console.log('🎯 Running actual detection...');
  const result = AdvancedTextDetector.detectText();
  console.log('🎯 Detection result:', result);
  
  return {
    url: window.location.href,
    detectorsFound: selectors.map(s => ({ selector: s, count: document.querySelectorAll(s).length })),
    detectionResult: result
  };
}

export function getGlobalTriggerServiceStatus() {
  return {
    serviceName: 'Advanced Global Trigger Service',
    version: '3.1.0', // Updated version
    features: [
      'Advanced text detection',
      'ChatGPT-specific detection',
      'Persona-aware refinement',
      'Multi-framework support',
      'Modern UI/UX',
      'Comprehensive error handling',
      'Debug utilities'
    ],
    usingPersonaTabIntegration: true,
    portkeyConnected: !!portkeyService
  };
} 