# SuperPrompt Global Trigger System - Comprehensive Documentation

## Overview

The Global Trigger System is SuperPrompt's flagship feature that provides intelligent prompt enhancement across any website. It integrates seamlessly with PortkeyAI to deliver context-aware prompt optimization with advanced text detection, visual feedback, and robust error handling.

## Architecture

### Core Components

#### 1. Advanced Text Detector (`lib/services/global-trigger-service.ts`)
- **Multi-strategy Detection**: 7 different detection strategies with intelligent fallbacks
- **Framework Compatibility**: Works with React, Vue, Angular, and vanilla JavaScript
- **Domain-specific Logic**: Specialized handling for ChatGPT, Gmail, Twitter, and other platforms
- **Confidence Scoring**: Intelligent scoring system for detection accuracy

#### 2. Global Trigger Service (`lib/services/global-trigger-service.ts`)
- **PortkeyAI Integration**: Direct integration with proven PortkeyAI infrastructure
- **Persona-aware Refinement**: Context-aware prompt enhancement using user personas
- **Fallback Systems**: Multiple fallback layers for reliability
- **Performance Optimization**: Efficient processing with minimal API calls

#### 3. Content Script Integration (`entrypoints/content-script.content.ts`)
- **Universal Injection**: Works on any website with text inputs
- **Visual Feedback**: Processing animations and state indicators
- **Drag-and-drop Interface**: User-customizable trigger positioning
- **Event Handling**: Comprehensive event delegation with performance optimization

## Detection Strategies

### Multi-Strategy Text Detection

The system implements 7 detection strategies in priority order:

```typescript
const detectionStrategies = [
  'chatGptSpecific',        // ChatGPT-specific detection (highest priority)
  'focusedElement',         // Currently focused element
  'recentlyInteracted',     // Recently interacted elements
  'contentWithCursor',      // Elements with cursor position
  'complexContentEditable', // Complex contenteditable elements
  'visibleInputs',          // Visible input fields
  'shadowDomElements'       // Shadow DOM elements (fallback)
];
```

### ChatGPT-Specific Detection

Enhanced detection for ChatGPT's modern interface:

```typescript
// ChatGPT-specific selectors (2024)
const chatGptSelectors = [
  'main textarea',                    // ChatGPT main textarea
  'form textarea',                    // Form-wrapped textarea
  '[data-testid="textbox"]',          // Common ChatGPT test ID
  'div[contenteditable="true"]',      // Primary ChatGPT input method
  'textarea[placeholder*="Message ChatGPT"]', // Updated placeholder
  'textarea[placeholder*="Send a message"]'   // Alternative placeholder
];
```

### Framework Compatibility

#### React Support
- **Value Tracker**: Handles React's `_valueTracker` property
- **Event Triggering**: Comprehensive event triggering for React components
- **Native Setters**: Uses native `HTMLInputElement.prototype.value` setter

#### Vue/Angular Support
- **Reactive Updates**: Proper handling of reactive frameworks
- **Event Delegation**: Advanced event delegation for dynamic content
- **Component Detection**: Automatic detection of framework-specific components

## User Interface Features

### Visual Feedback System

#### Processing Animation
```css
.superprompt-trigger-icon.processing {
  animation: shine 1.5s ease-in-out infinite;
  background-color: #f0f5ff;
  border-color: rgba(59, 130, 246, 0.8);
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.6);
}

@keyframes shine {
  0% { transform: scale(1); }
  50% { transform: scale(1.05); box-shadow: 0 6px 20px rgba(59, 130, 246, 0.8); }
  100% { transform: scale(1); }
}
```

#### Back Button System
- **Green Undo Icon**: Appears after text refinement
- **Original Text Restoration**: Restores exact original text
- **Auto-hide**: Disappears after 10 seconds
- **Visual States**: Icon changes color to indicate refined state

### Drag-and-Drop Interface

#### Positioning System
- **Left/Right Borders**: Users can drag between left and right borders
- **Visual Feedback**: Border highlights during drag operations
- **Persistence**: User preferences saved per input element
- **Smooth Transitions**: Professional animations during repositioning

#### Element Targeting
```typescript
// Smart element targeting with CSS selector generation
function getElementSelector(element: Element): string {
  if (element.id) return `#${element.id}`;
  if (element.className) return `.${element.className.split(' ')[0]}`;
  return element.tagName.toLowerCase();
}
```

## Prompt Enhancement Engine

### Intelligent Input Analysis

The system automatically analyzes user input to determine:

#### Input Type Detection
- **Question**: Interrogative statements requiring answers
- **Request**: Direct requests for action or information
- **Statement**: Declarative statements needing enhancement
- **Code**: Programming-related requests
- **General**: Miscellaneous input types

#### Complexity Assessment
- **Low**: Simple, single-concept requests
- **Medium**: Multi-step or moderately complex requests
- **High**: Complex, multi-domain requests requiring detailed analysis

#### Domain Classification
- **Web Development**: Frontend, backend, full-stack development
- **Data Science**: Analytics, machine learning, statistics
- **Business**: Marketing, strategy, operations
- **Design**: UI/UX, graphic design, user experience

### Context-Aware Enhancement

#### Type-Specific Optimization
```typescript
function getTypeSpecificInstructions(inputType: string): string {
  switch (inputType) {
    case 'question':
      return 'Structure as clear, comprehensive questions with specific sub-questions and context requirements.';
    case 'code':
      return 'Include specific programming language, framework, error handling, and documentation requirements.';
    case 'request':
      return 'Add specific deliverables, timeline, constraints, and success criteria.';
    default:
      return 'Enhance clarity and add relevant context for optimal AI comprehension.';
  }
}
```

#### Domain-Specific Guidance
```typescript
function getDomainSpecificGuidance(domain: string): string {
  switch (domain) {
    case 'web_development':
      return 'Include framework specifications, browser compatibility, performance considerations, and testing requirements.';
    case 'data_science':
      return 'Specify data types, statistical methods, visualization requirements, and scalability considerations.';
    case 'business':
      return 'Include stakeholder analysis, market context, KPIs, timeline, and resource constraints.';
    default:
      return 'Add domain-relevant context and technical specifications.';
  }
}
```

## Integration with PortkeyAI

### Service Architecture

#### Direct Integration
```typescript
// Uses PersonaTab's proven PortkeyAI infrastructure
import { refinePrompt, testConnection, portkeyService } from '../portkey-client';

export async function refineWithGlobalTrigger(userInput: string): Promise<GlobalTriggerRefinementResult> {
  // Test connection first (same as PersonaTab)
  const isConnected = await testConnection();
  if (!isConnected) {
    return createFallbackRefinement(userInput);
  }

  // Analyze input to understand context
  const analysis = analyzeUserInput(userInput);
  
  // Create enhancement target based on analysis
  const enhancementTarget = createEnhancementTarget(analysis);
  
  // Use the exact same refinePrompt method that PersonaTab uses
  const refinedPrompt = await refinePrompt(userInput, enhancementTarget);
  
  return { success: true, refinedPrompt };
}
```

#### Fallback Systems
1. **Primary**: PortkeyAI-powered intelligent refinement
2. **Secondary**: Template-based local fallback refinement
3. **Tertiary**: Basic pattern-based enhancement

### Configuration

#### Environment Variables
```bash
VITE_PORTKEY_API_KEY=your_portkey_api_key
VITE_PORTKEY_VIRTUAL_KEY=your_portkey_virtual_key
VITE_PORTKEY_PROJECT_NAME=APG test
```

#### API Integration
- **Connection Testing**: Automatic connectivity verification
- **Error Handling**: Graceful degradation on API failures
- **Rate Limiting**: Built-in rate limiting and retry mechanisms
- **Performance Monitoring**: Real-time performance tracking

## Text Insertion System

### Robust Element Targeting

#### Enhanced Detection
```typescript
function getFocusedInput(): Element | null {
  // Strategy 1: Get currently focused element
  const focusedElement = document.activeElement;
  if (isEditableElement(focusedElement)) {
    return focusedElement;
  }
  
  // Strategy 2: Find inputs with existing content
  const inputsWithContent = document.querySelectorAll('input, textarea, [contenteditable]');
  for (const input of inputsWithContent) {
    if (hasContent(input) && isVisible(input)) {
      return input;
    }
  }
  
  // Strategy 3: Find any visible input as last resort
  return document.querySelector('input:not([type="hidden"]), textarea, [contenteditable]');
}
```

#### Framework-Specific Handling
```typescript
function insertTextIntoElement(element: Element, text: string): boolean {
  // Store direct element reference for reliability
  (window as any).__superprompt_target_element = element;
  
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
    // Handle React's _valueTracker
    const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype, 'value'
    )?.set;
    if (nativeInputValueSetter) {
      nativeInputValueSetter.call(element, text);
    } else {
      element.value = text;
    }
    
    // Trigger comprehensive events for framework compatibility
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('keyup', { bubbles: true }));
  }
  
  // Verification system
  setTimeout(() => {
    const currentValue = getElementValue(element);
    if (currentValue !== text) {
      console.warn('Text insertion verification failed');
    }
  }, 100);
  
  return true;
}
```

## Platform-Specific Integration

### Supported Platforms

#### AI Chat Platforms
- **ChatGPT**: Enhanced detection for modern interface
- **Claude**: Anthropic's AI assistant
- **Google Bard**: Google's AI chatbot
- **Microsoft Copilot**: Microsoft's AI assistant

#### Writing Platforms
- **Google Docs**: Real-time collaborative editing
- **Microsoft Word Online**: Microsoft's web-based editor
- **Notion**: All-in-one workspace
- **Evernote**: Note-taking application

#### Communication Tools
- **Gmail**: Email composition
- **Outlook**: Microsoft's email client
- **Slack**: Team communication
- **Discord**: Community chat

#### Social Media
- **Twitter/X**: Social media posts
- **LinkedIn**: Professional networking
- **Facebook**: Social media content
- **Instagram**: Visual content creation

### Platform-Specific Optimizations

#### ChatGPT Enhancements
- **Modern Selectors**: Updated for 2024 interface changes
- **Contenteditable Support**: Enhanced handling of complex DOM structures
- **Dynamic Loading**: Better handling of SPA navigation
- **ProseMirror Support**: Support for modern rich text editors

#### Gmail Integration
- **Compose Window**: Enhanced detection in compose interface
- **Reply/Forward**: Support for reply and forward contexts
- **Draft Management**: Integration with Gmail's draft system
- **Signature Handling**: Proper handling of email signatures

## Performance Optimization

### Efficient Processing

#### Smart Caching
- **Element Caching**: Cache frequently accessed DOM elements
- **Selector Optimization**: Optimized CSS selectors for faster queries
- **Event Delegation**: Efficient event handling with minimal overhead

#### API Optimization
- **Connection Pooling**: Reuse PortkeyAI connections
- **Batch Processing**: Process multiple requests efficiently
- **Request Deduplication**: Avoid duplicate API calls
- **Response Caching**: Cache responses for repeated requests

### Memory Management

#### Resource Cleanup
- **Event Listener Cleanup**: Proper cleanup of event listeners
- **Timer Management**: Efficient timer and interval management
- **DOM Reference Cleanup**: Prevent memory leaks from DOM references
- **Storage Optimization**: Efficient Chrome storage usage

## Error Handling and Recovery

### Comprehensive Error Handling

#### Detection Failures
```typescript
// Multiple fallback strategies
for (const strategy of this.detectionStrategies) {
  try {
    const result = await this.executeStrategy(strategy);
    if (result) {
      return result;
    }
  } catch (error) {
    console.warn(`Strategy "${strategy}" failed:`, error);
  }
}
```

#### API Failures
- **Connection Testing**: Automatic connectivity verification
- **Retry Logic**: Intelligent retry with exponential backoff
- **Fallback Refinement**: Local fallback when API unavailable
- **User Feedback**: Clear error messages and recovery suggestions

### Recovery Mechanisms

#### Session Recovery
- **State Restoration**: Restore previous session state
- **Element Recovery**: Recover lost element references
- **Configuration Recovery**: Restore user preferences
- **Data Recovery**: Recover lost user data

## Testing and Quality Assurance

### Automated Testing

#### Test Scripts
```bash
# Test PortkeyAI connectivity
pnpm test:portkey

# Test Global Trigger Service
pnpm test:global-trigger

# Test ChatGPT-specific detection
pnpm test:chatgpt-detection

# Test content script refinement
pnpm test:content-refinement
```

#### Test Coverage
- **Unit Tests**: Individual component testing
- **Integration Tests**: End-to-end workflow testing
- **Cross-platform Tests**: Multi-platform compatibility testing
- **Performance Tests**: Load and stress testing

### Manual Testing Protocols

#### Basic Functionality
1. **Load Extension**: Install and enable extension
2. **Navigate to Website**: Go to supported platform
3. **Type Text**: Enter text in input field
4. **Click Trigger**: Click global trigger icon
5. **Verify Enhancement**: Confirm text is enhanced
6. **Test Back Button**: Verify original text restoration

#### Advanced Testing
- **Cross-platform Compatibility**: Test on multiple platforms
- **Framework Testing**: Test with different web frameworks
- **Edge Case Testing**: Test with empty inputs, long text, special characters
- **Performance Testing**: Test with high-frequency usage

## Debugging and Troubleshooting

### Debug Tools

#### Built-in Debugging
```javascript
// Debug ChatGPT detection
window.debugChatGptDetection()

// Check platform status
chrome.runtime.sendMessage({ type: 'CHECK_PLATFORM_STATUS' }, console.log)

// Manual element detection
document.querySelectorAll('div[contenteditable="true"]')
document.querySelectorAll('[data-testid="textbox"]')
```

#### Console Commands
```javascript
// Check extension logs
console.log('SuperPrompt trigger container:', document.querySelector('[data-superprompt-trigger]'))

// Test element detection
document.querySelectorAll('input, textarea, [contenteditable]')

// Check trigger state
document.querySelector('.superprompt-trigger-icon')?.classList
```

### Common Issues and Solutions

#### Issue 1: Trigger Not Appearing
**Symptoms**: Global trigger icon doesn't appear on websites
**Causes**: 
- Site not enabled in Integration tab
- Content script not injected
- CSS conflicts with website styles

**Solutions**:
- Enable site in Integration tab
- Check content script injection
- Verify CSS specificity

#### Issue 2: Text Not Detected
**Symptoms**: Clicking trigger doesn't detect text from input field
**Causes**:
- Outdated DOM selectors
- Framework-specific input handling
- Dynamic content loading

**Solutions**:
- Update selectors for modern interfaces
- Add framework-specific handling
- Implement dynamic content detection

#### Issue 3: Enhancement Not Working
**Symptoms**: Text detected but not enhanced
**Causes**:
- PortkeyAI API issues
- Network connectivity problems
- Invalid API configuration

**Solutions**:
- Test PortkeyAI connectivity
- Check network connection
- Verify API configuration

## Future Enhancements

### Planned Features

#### Advanced AI Integration
- **Multi-model Support**: Integration with multiple AI models
- **Custom Models**: User-defined AI models for specific domains
- **Learning System**: Adaptive enhancement based on user preferences
- **Context Memory**: Remember previous interactions for better enhancement

#### Enhanced User Experience
- **Custom Templates**: User-defined enhancement templates
- **Batch Processing**: Enhance multiple prompts simultaneously
- **Collaborative Features**: Share enhancements with team members
- **Analytics Dashboard**: Detailed usage analytics and insights

#### Platform Expansion
- **Mobile Support**: Extension for mobile browsers
- **Desktop Applications**: Native desktop app integration
- **API Access**: Public API for third-party integrations
- **Enterprise Features**: Advanced features for enterprise users

### Technical Improvements

#### Performance Enhancements
- **WebAssembly Integration**: Faster processing with WASM
- **Service Worker Optimization**: Improved background processing
- **Caching Strategies**: Advanced caching for better performance
- **Load Balancing**: Distributed processing for high availability

#### Security Enhancements
- **End-to-end Encryption**: Encrypt all user data
- **Privacy Controls**: Granular privacy settings
- **Audit Logging**: Comprehensive audit trails
- **Compliance**: Enhanced compliance with privacy regulations

---

*This comprehensive Global Trigger documentation provides complete coverage of SuperPrompt's flagship feature, including architecture, implementation, testing, and future enhancements for developers and technical stakeholders.*
