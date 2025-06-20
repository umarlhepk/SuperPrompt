#!/bin/bash

# Load environment variables from .env file
export $(cat .env | xargs)

# Build the extension
npm run build

echo "✅ Extension built successfully with environment variables loaded!"
echo "📁 Output: .output/chrome-mv3/"
echo "🔑 Client ID: $VITE_GOOGLE_CLIENT_ID" 