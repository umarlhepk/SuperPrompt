# NuePrompt Chrome Extension

An AI-powered Chrome extension for intelligent prompt enhancement across various AI platforms.

## Features

- **🧠 Advanced Prompt Engine**: Next-generation prompt optimization using first principles thinking
- **🎯 Intelligent Enhancement**: Deep analysis and strategic optimization for superior AI outputs
- **⚡ Smart Quality Selection**: Automatic optimization strategy selection based on input complexity
- **🔄 Global Trigger Integration**: Drag-and-drop trigger icons for instant prompt enhancement
- **📊 Performance Tracking**: Comprehensive metrics and quality predictions
- **🔐 Secure Authentication**: Google authentication via Chrome Identity API and Supabase
- **🏪 State Management**: Zustand with Chrome storage persistence
- **🎨 Modern UI**: React 19 with Tailwind CSS, Shadcn UI, and Framer Motion
- **🎛️ Platform Control**: Enable/disable functionality per website
- **📝 Full TypeScript**: Complete type safety throughout

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended)
- Chrome browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/nueprompt.git
   cd nueprompt
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file with:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   VITE_PORTKEY_API_KEY=your_portkey_api_key
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Load the extension in Chrome**
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `.output/chrome-mv3` directory

### Building for Production

```bash
# Build optimized version
pnpm build

# Create distribution package
pnpm zip
```

The packaged extension will be available in the `.output` directory.

## Development

### Project Structure

```
nueprompt/
├── entrypoints/           # Extension entry points
│   ├── popup/            # Popup UI
│   ├── background.ts     # Service worker
│   └── content.ts        # Content scripts
├── components/           # React components
│   ├── ui/              # UI components (Shadcn)
│   └── providers/       # Context providers
├── lib/                  # Core libraries
│   ├── auth-manager.ts  # Authentication
│   ├── supabase.ts      # Supabase client
│   ├── portkey-client.ts # AI service client
│   └── store/           # Zustand stores
├── public/              # Static assets
└── Documentation/       # Project documentation
```

### Code Quality

```bash
# Run ESLint
pnpm lint

# Fix ESLint issues
pnpm lint:fix

# Format code
pnpm format
```

### Testing

```bash
# Test PortkeyAI integration
pnpm test:portkey

# Test Global Trigger
pnpm test:global-trigger

# Test Content Script
pnpm test:content-refinement

# Test NuePrompt Engine
pnpm test:nueprompt
```

## Documentation

Comprehensive documentation is available in the `/Documentation` folder:

- **[Project Overview](./Documentation/Overview/project-overview.md)** - Complete project overview
- **[Authentication System](./Documentation/Authentication/authentication-system.md)** - Auth implementation details
- **[Setup Guide](./Documentation/Setup/setup-guide.md)** - Detailed setup instructions
- **[System Architecture](./Documentation/Architecture/system-architecture.md)** - Technical architecture
- **[API Reference](./Documentation/API/api-reference.md)** - API documentation

## Authentication Flow

1. User clicks "Continue with Google"
2. Chrome Identity API handles the OAuth flow
3. Google returns ID token
4. Token passed to Supabase for authentication
5. Supabase creates/updates user and returns session
6. Session stored in Chrome storage
7. UI updates to show authenticated state

## State Management

The application uses Zustand with Chrome storage persistence:

- **`useAuthStore`**: Authentication state and actions
- **`useSettingsStore`**: User preferences and settings
- **`useUserStore`**: User profile and usage statistics

## Key Features

### Global Trigger System

Interactive trigger icons appear on input fields:
- Placement on right border of input fields
- Draggable between left and right borders
- Visual feedback during drag operations
- Automatic text selection on click
- Persistent user preferences
- Platform-specific activation

### Prompt Optimization Engine

Revolutionary prompt optimization using first principles thinking:

```typescript
import { optimizeWithSuperPrompt, smartOptimize } from './lib/superprompt-integration';

// Smart optimization (auto quality level)
const result = await smartOptimize('help me with coding');

// Expert-level optimization
const expertResult = await optimizeWithSuperPrompt(
  'analyze market trends',
  {
    qualityLevel: 'expert',
    targetDomain: 'business_analysis',
    outputFormat: 'structured_report'
  }
);
```

#### Optimization Strategies

- **Clarity Maximization**: Eliminates ambiguity
- **Context Enrichment**: Adds comprehensive background
- **Cognitive Structuring**: Aligns with AI processing patterns
- **Output Optimization**: Defines desired format
- **Meta-Prompting**: Guides AI reasoning

### AI-Powered Persona Generation

Generate custom personas using the PortkeyAI API:

```typescript
import { generatePersona } from './lib/portkey-client';

const persona = await generatePersona(
  'A cybersecurity expert who explains complex concepts simply'
);
```

## Technology Stack

### Frontend
- React 19
- TypeScript
- Tailwind CSS v4
- Shadcn UI
- Radix UI
- Framer Motion
- Zustand

### Backend
- Supabase (Database + Auth + Realtime)
- PostgreSQL
- Edge Functions
- Row Level Security

### Chrome Extension
- WXT Framework
- Manifest V3
- Service Worker
- Chrome Identity API

### AI Integration
- PortkeyAI Gateway
- GPT-4
- Virtual Key Management

## Contributing

We welcome contributions! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write clear commit messages
5. Submit a pull request

## License

MIT

## Support

For issues, questions, or contributions:
- GitHub Issues: [Report a bug](https://github.com/yourusername/nueprompt/issues)
- Documentation: [View docs](./Documentation/)
- Email: support@nueprompt.com

---

**Built with ❤️ using React, Supabase, and the WXT framework**
