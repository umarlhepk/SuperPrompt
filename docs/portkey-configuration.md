# Portkey API Configuration

This document explains how to configure the Portkey API integration in the SuperPrompt extension.

## Important Configuration

The SuperPrompt extension uses Portkey.ai for its AI features. Here are the key configuration parameters:

### Project Name

- **Important**: The Portkey project name must be set to `APG test` to work correctly
- This is set in multiple places:
  - In the `lib/portkey-client.ts` file (default value if environment variable not present)
  - In the `.env` file as `VITE_PORTKEY_PROJECT_NAME`
  - In the `wxt.config.ts` file in the Vite define section

### API Keys

The Portkey integration requires two API keys:

1. **Portkey API Key**: Used to authenticate with the Portkey service
   - Set in `.env` as `VITE_PORTKEY_API_KEY`
   - May be URL-encoded to handle special characters

2. **Virtual Key**: Used to identify which provider (e.g., OpenAI) to use
   - Set in `.env` as `VITE_PORTKEY_VIRTUAL_KEY`
   - Default example: `open-ai-virtual-3bcb8c`

## Troubleshooting

If you encounter errors like "No such project: 'SuperPrompt'" or other project name issues:

1. Check that all references to the project name in the codebase are set to `APG test`
2. Ensure the `.env` file has the correct project name without trailing characters
3. Rebuild the extension with `pnpm build` after making changes

For testing Portkey connectivity, use the script at `scripts/test-portkey.mjs`:

```bash
node scripts/test-portkey.mjs
```

## Implementation Details

The Portkey client is implemented in `lib/portkey-client.ts` with key features:

- URL-encoded API key handling
- Project name validation and processing
- Functionality for persona generation and prompt refinement
- Comprehensive error handling and logging

When making changes to the Portkey configuration, be sure to update all relevant files to maintain consistency. 