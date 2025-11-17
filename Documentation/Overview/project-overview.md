# NuePrompt - Project Overview

## Short Summary

NuePrompt is an AI-powered Chrome extension that enhances user prompts across various platforms using advanced prompt optimization techniques. It features Google OAuth authentication, real-time notifications, and seamless integration with multiple AI services.

## Why It Matters

NuePrompt transforms simple user inputs into highly optimized, context-rich prompts that produce superior AI outputs. It bridges the gap between what users want to ask and what AI models understand best, making AI interactions more effective for everyone.

## Folder Location

`/Users/mac/Desktop/NuePrompt/Documentation/Overview/project-overview.md`

## What Is NuePrompt?

NuePrompt is a Chrome extension (Manifest V3) that provides:
- **Intelligent Prompt Enhancement**: Automatically optimizes user inputs for better AI responses
- **Multi-Platform Support**: Works across ChatGPT, Claude, Gemini, and other AI platforms
- **Secure Authentication**: Google OAuth integration via Chrome Identity API
- **Real-Time Notifications**: Live updates and system alerts
- **Global Trigger System**: Drag-and-drop trigger icons on input fields
- **Smart Quality Selection**: Automatic optimization based on input complexity

## Core Features

### 1. Prompt Optimization Engine
- First principles thinking approach
- Clarity maximization
- Context enrichment
- Cognitive structuring
- Output format optimization
- Meta-prompting capabilities

### 2. Authentication System
- Google OAuth via Chrome Identity API
- Supabase backend integration
- Automatic session management
- Token refresh handling
- Cross-extension state sync

### 3. Notification System
- Real-time database subscriptions
- Priority-based notifications
- Category-based filtering
- Action buttons for quick responses
- Smart grouping and badges

### 4. Global Trigger Integration
- Visual trigger icons on input fields
- Draggable positioning
- Platform-specific enable/disable
- Seamless text injection
- Framework-agnostic detection

## Technology Stack

### Frontend
- **React 19**: Latest React with concurrent features
- **TypeScript**: Full type safety throughout
- **Tailwind CSS v4**: Modern utility-first styling
- **Shadcn UI**: Beautiful, accessible components
- **Radix UI**: Headless UI primitives
- **Framer Motion**: Smooth animations
- **Zustand**: Lightweight state management

### Backend
- **Supabase**: PostgreSQL database + Auth + Real-time
- **Edge Functions**: Serverless functions for notifications
- **Row Level Security**: Database-level access control
- **Real-time Subscriptions**: Live data updates

### Chrome Extension
- **WXT Framework**: Modern extension development
- **Manifest V3**: Latest Chrome extension standard
- **Service Worker**: Background processing
- **Content Scripts**: Page interaction
- **Chrome Identity API**: Secure OAuth

### AI Integration
- **PortkeyAI Gateway**: Multi-provider AI access
- **GPT-4**: Advanced language model
- **Virtual Keys**: Secure API key management

## Project Structure

```
NuePrompt/
├── entrypoints/              # Extension entry points
│   ├── popup/               # Extension popup UI
│   ├── background.ts        # Service worker
│   ├── content.ts           # Content scripts
│   └── oauth-callback.html  # OAuth redirect page
├── components/              # React components
│   ├── ui/                 # UI components (Shadcn)
│   └── providers/          # Context providers
├── lib/                     # Core libraries
│   ├── auth-manager.ts     # Authentication logic
│   ├── supabase.ts         # Supabase client
│   ├── portkey-client.ts   # AI service client
│   ├── store/              # Zustand stores
│   └── services/           # Business logic
├── public/                  # Static assets
├── Documentation/           # Project documentation
│   ├── Overview/           # Project overviews
│   ├── Architecture/       # System architecture
│   ├── Setup/              # Setup guides
│   ├── Authentication/     # Auth documentation
│   ├── Components/         # Component docs
│   └── API/                # API references
├── migrations/             # Database migrations
└── supabase/              # Supabase functions
    └── functions/         # Edge functions
```

## Key Workflows

### User Authentication Flow
1. User clicks "Sign in with Google"
2. Chrome Identity API launches OAuth flow
3. Google returns ID token
4. Supabase validates token
5. User record created/updated
6. Session stored in Chrome storage
7. UI updates to authenticated state

### Prompt Enhancement Flow
1. User types text in any input field
2. Global trigger icon appears
3. User clicks trigger
4. Text extracted from input
5. Sent to PortkeyAI for optimization
6. Enhanced prompt returned
7. Text inserted back into field
8. User can edit or submit

### Notification Flow
1. System event occurs (e.g., limit reached)
2. Edge function creates notification
3. Real-time subscription triggers
4. Notification appears in extension
5. User can read, dismiss, or take action
6. State synced across all extension contexts

## Subscription Plans

### Trial (Free)
- 50 prompts/month
- Basic optimization
- 7-day duration
- Email support

### Starter ($9.99/month)
- 200 prompts/month
- 2 custom templates
- Standard optimization
- Email support
- Usage analytics

### Plus ($24.99/month)
- 600 prompts/month
- 4 custom templates
- Advanced optimization
- Priority support
- Export capabilities
- API access

### Pro ($39.99/month)
- 1200 prompts/month
- 8 custom templates
- Expert optimization
- Live chat support
- Custom integrations
- White-label options

## Security & Privacy

### Data Protection
- End-to-end encryption for sensitive data
- Secure token storage in Chrome storage
- Row Level Security (RLS) on all tables
- Input sanitization and validation
- Content Security Policy implementation

### Compliance
- GDPR compliant
- CCPA compliant
- Data minimization principles
- Right to deletion support
- Transparent data usage

## Performance

### Optimization Strategies
- Code splitting for faster loads
- Lazy loading of components
- Multi-layer caching (memory + storage)
- Tree-shaking for minimal bundle size
- Service worker for background tasks

### Metrics
- Initial load: <500ms
- Prompt optimization: <2s
- Notification delivery: <100ms
- Session restore: <200ms

## Development Setup

### Prerequisites
- Node.js 18+
- pnpm (recommended)
- Chrome browser
- Git

### Quick Start
```bash
# Clone repository
git clone https://github.com/yourusername/nueprompt.git
cd nueprompt

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Build extension
pnpm build

# Load in Chrome
# 1. Go to chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select .output/chrome-mv3 directory
```

## Examples

### Basic Usage
```typescript
// Optimize a simple prompt
const result = await smartOptimize('help me with coding');

// Result: "I need assistance with programming. Please provide:
// 1. The specific programming language or framework you're working with
// 2. A clear description of what you're trying to accomplish
// 3. Any relevant code snippets or error messages
// 4. Your current level of experience with this technology"
```

### Advanced Usage
```typescript
// Expert-level optimization with specific requirements
const result = await optimizeWithSuperPrompt(
  'analyze market trends',
  {
    qualityLevel: 'expert',
    targetDomain: 'business_analysis',
    outputFormat: 'structured_report'
  }
);
```

### Authentication
```typescript
// Using the auth hook
const { user, isAuthenticated, signIn, signOut } = useAuth();

if (!isAuthenticated) {
  await signIn();
}
```

## Best Practices

### For Users
1. Be specific about your needs
2. Provide context when available
3. Use the drag trigger for quick access
4. Enable notifications for important updates
5. Customize enabled platforms in settings

### For Developers
1. Always use TypeScript
2. Follow functional programming patterns
3. Keep components small and focused
4. Use Zustand for state management
5. Implement proper error handling
6. Write clear commit messages
7. Use branches for AI-generated code
8. Test authentication flows thoroughly

### For System Administrators
1. Regularly rotate API keys
2. Monitor usage metrics
3. Review security logs
4. Keep dependencies updated
5. Backup database regularly
6. Test disaster recovery plans
7. Monitor performance metrics

## Related Files

- [System Architecture](../Architecture/system-architecture.md)
- [Authentication System](../Authentication/authentication-system.md)
- [Setup Guide](../Setup/setup-guide.md)
- [API Reference](../API/api-reference.md)
- [Component Library](../Components/component-library.md)

## Version

**Last Updated**: January 30, 2025  
**Project Version**: 1.0.0  
**Status**: Production Ready

