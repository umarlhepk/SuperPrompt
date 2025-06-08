# Global Trigger Integration with PortkeyAI

## Overview

The Global Trigger feature has been successfully integrated with PortkeyAI to provide intelligent prompt refinement when users click the global trigger icon. This integration reuses the existing PortkeyAI infrastructure from the Personas tab and provides sophisticated, context-aware prompt enhancement.

## Architecture

### Components

1. **Global Trigger Template** (`lib/templates/global-trigger-template.ts`)
   - Analyzes user input to determine type, complexity, and domain
   - Creates structured system and user prompts for PortkeyAI
   - Provides intelligent context-aware prompt optimization

2. **Global Trigger Service** (`lib/services/global-trigger-service.ts`)
   - Integrates with existing PortkeyAI client
   - Handles prompt refinement requests
   - Provides fallback mechanisms for reliability

3. **Background Script Integration** (`entrypoints/background.ts`)
   - Updated to use the Global Trigger Service
   - Maintains compatibility with existing message flow
   - Provides graceful error handling

## Flow

```
User clicks Global Trigger Icon
       ↓
Content Script captures text from input field
       ↓
Message sent to Background Script (REFINE_PROMPT)
       ↓
Background Script uses Global Trigger Service
       ↓
Service analyzes input and creates optimized prompt
       ↓
PortkeyAI processes the prompt enhancement
       ↓
Refined prompt returned to UI
       ↓
Enhanced text inserted into original input field
```

## Features

### Intelligent Input Analysis

The system automatically detects:
- **Input Type**: question, request, statement, code, general
- **Complexity Level**: low, medium, high
- **Domain**: web_development, data_science, business, design

### Context-Aware Enhancement

Based on the analysis, the system applies:
- Type-specific optimization strategies
- Complexity-appropriate enhancements
- Domain-relevant technical guidance

### Robust Fallback System

- Primary: PortkeyAI-powered intelligent refinement
- Secondary: Template-based local fallback refinement
- Tertiary: Basic pattern-based enhancement

## Usage

### For Users

1. Click on any text input field (textarea, input, contenteditable)
2. Type your prompt or question
3. Click the global trigger icon (fixed on window border)
4. The system captures your text and enhances it
5. Enhanced prompt is automatically inserted back into the field

### For Developers

```typescript
import { refineWithGlobalTrigger } from '@/lib/services/global-trigger-service';

// Refine any user input
const result = await refineWithGlobalTrigger('create a React component');

console.log(result.refinedPrompt);
// Output: "Create a React functional component with TypeScript support, including proper type definitions, props interface, and JSX structure. Include component documentation, error handling, and usage examples. Follow React best practices for component organization and naming conventions."
```

## Testing

### Manual Testing
1. Open the extension
2. Navigate to any website with text inputs
3. Click in a text field and type a simple prompt
4. Click the global trigger icon
5. Observe the enhanced prompt

### Automated Testing
```bash
# Test PortkeyAI connectivity
pnpm test:portkey

# Test Global Trigger Service
pnpm test:global-trigger
```

## Configuration

The Global Trigger uses the same PortkeyAI configuration as the Personas tab:

- **API Key**: `VITE_PORTKEY_API_KEY`
- **Virtual Key**: `VITE_PORTKEY_VIRTUAL_KEY`
- **Project Name**: `VITE_PORTKEY_PROJECT_NAME` (should be "APG test")

## Examples

### Input Types and Enhancement

| Input Type | Example Input | Enhanced Output |
|------------|---------------|-----------------|
| **Question** | "What is React?" | "What is React, including its core concepts, key features, and practical use cases? Provide examples of React components and explain how React differs from other JavaScript frameworks." |
| **Code Request** | "create a function" | "Create a JavaScript/TypeScript function with proper parameter typing, return type definitions, error handling, and comprehensive documentation. Include usage examples, test cases, and follow coding best practices." |
| **General** | "help with CSS" | "Provide comprehensive CSS guidance including modern techniques, best practices, browser compatibility considerations, and practical examples. Include responsive design principles and performance optimization tips." |

### Domain-Specific Enhancement

| Domain | Input | Key Enhancements Added |
|--------|-------|----------------------|
| **Web Development** | "build an API" | + Framework specifications, REST principles, authentication, testing |
| **Data Science** | "analyze data" | + Statistical methods, visualization, data validation, scalability |
| **Business** | "marketing strategy" | + Market analysis, KPIs, stakeholder considerations, timeline |
| **Design** | "create interface" | + Usability guidelines, accessibility, responsive design, user testing |

## Integration Benefits

1. **Consistency**: Reuses existing PortkeyAI infrastructure
2. **Reliability**: Multiple fallback layers ensure functionality
3. **Intelligence**: Context-aware enhancements based on input analysis
4. **Scalability**: Template system allows easy addition of new domains/types
5. **Performance**: Efficient prompt optimization without redundant API calls

## Future Enhancements

- **Persona Integration**: Combine global trigger with selected personas
- **Learning System**: Adapt enhancements based on user preferences
- **Multi-language Support**: Enhance prompts in different languages
- **Custom Templates**: Allow users to create domain-specific templates
- **Analytics**: Track enhancement effectiveness and user satisfaction

## Troubleshooting

### Common Issues

1. **No Enhancement Occurring**
   - Check PortkeyAI configuration in `.env`
   - Verify API keys are correctly set
   - Test connectivity with `pnpm test:global-trigger`

2. **Fallback Mode**
   - PortkeyAI service may be unavailable
   - Check network connectivity
   - Review background script console for errors

3. **Unexpected Enhancements**
   - Input type detection may need refinement
   - Check `analyzeUserInput` function in template
   - Consider adding more specific patterns

### Debug Commands

```bash
# Test PortkeyAI connectivity
pnpm test:portkey

# Test Global Trigger Service with various inputs
pnpm test:global-trigger

# Check configuration
node -e "console.log(require('dotenv').config())"
``` 