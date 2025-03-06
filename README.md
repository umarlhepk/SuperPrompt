# SuperPrompt Chrome Extension

A Chrome extension for AI-powered prompt enhancement across various platforms.

## Features

- **Authentication**: Secure Google authentication using Chrome's identity API and Supabase
- **State Management**: Zustand with Chrome storage persistence
- **Modern UI**: React 19 with Tailwind CSS, Shadcn UI, and Framer Motion
- **Interactive Input Triggers**: Draggable trigger icons for text input enhancement
- **Platform-Specific Integration**: Enable/disable functionality per website
- **TypeScript**: Full type safety throughout the codebase
- **ESLint & Prettier**: Code quality and formatting

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended)
- Chrome browser

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/superprompt.git
   cd superprompt
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up environment variables:
   Create a `.env` file with the following variables:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   VITE_GOOGLE_CLIENT_ID=your_google_client_id
   ```

4. Start the development server:
   ```bash
   pnpm dev
   ```

5. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `.output` directory

### Building for Production

```bash
pnpm build
pnpm zip
```

The packaged extension will be available in the `.output` directory.

## Development

### Code Quality

Run ESLint:
```bash
pnpm lint
```

Fix ESLint issues:
```bash
pnpm lint:fix
```

Format code with Prettier:
```bash
pnpm format
```

### Project Structure

- `entrypoints/`: Extension entry points (popup, background, content scripts)
- `components/`: React components
- `lib/`: Utilities and services
  - `store/`: Zustand stores
  - `auth/`: Authentication utilities
- `public/`: Static assets

## Authentication Flow

1. User clicks "Continue with Google"
2. Chrome's identity API handles the OAuth flow and returns a token
3. We fetch the user's info from Google using this token
4. We pass the token to Supabase for authentication
5. Supabase creates/updates the user and returns a session
6. The session is stored in Chrome's local storage
7. The UI updates to show the authenticated state

## State Management

The application uses Zustand for state management with Chrome storage persistence:

- `useAuthStore`: Authentication state and actions
- `useSettingsStore`: User preferences and settings
- `useUserStore`: User profile and usage statistics

## Input Trigger Feature

The extension adds an interactive trigger icon to input fields on enabled websites:

- **Placement**: Icons appear on the right border of input fields (textareas, input boxes, contenteditable elements)
- **Draggable**: Users can reposition the icon between left and right borders via drag-and-drop
- **Visual Feedback**: Drag operations show border highlights to indicate valid drop locations
- **Text Selection**: Clicking the icon automatically selects all text in the input field for quick enhancement
- **Persistence**: User's preferred icon positions are saved per input element
- **Platform-Specific**: Only activates on websites enabled in the extension's Integrations tab

## License

MIT
