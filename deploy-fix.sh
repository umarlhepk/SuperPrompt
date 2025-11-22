#!/bin/bash

echo "🚀 Deploying Portkey 401 Fix..."
echo ""

# Check if we're in the right directory
if [ ! -f "wxt.config.ts" ]; then
    echo "❌ Error: Must run from project root"
    exit 1
fi

# Step 1: Deploy Edge Function
echo "📦 Step 1: Deploying ai-proxy Edge Function..."
supabase functions deploy ai-proxy

if [ $? -ne 0 ]; then
    echo "❌ Edge Function deployment failed"
    echo "Make sure you're logged in: supabase login"
    exit 1
fi

echo "✅ Edge Function deployed"
echo ""

# Step 2: Build extension
echo "🔨 Step 2: Building extension..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed"
    exit 1
fi

echo "✅ Extension built"
echo ""

# Step 3: Instructions
echo "✅ Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Go to chrome://extensions/"
echo "2. Find 'NuePrompt' and click the refresh icon"
echo "3. Sign in (if not already)"
echo "4. Test Global Trigger on ChatGPT"
echo ""
echo "🔍 Monitor logs:"
echo "   supabase functions logs ai-proxy --tail"
echo ""
echo "🎉 You should no longer see 401 errors!"





