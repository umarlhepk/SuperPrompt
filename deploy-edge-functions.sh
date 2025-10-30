#!/bin/bash

# Deploy Supabase Edge Functions
# This script deploys all Edge Functions to your Supabase project

set -e

echo "🚀 Deploying Supabase Edge Functions..."
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Installing..."
    npm install -g supabase
fi

# Check if logged in
echo "📋 Checking Supabase login status..."
if ! supabase projects list &> /dev/null; then
    echo "❌ Not logged in. Please run: supabase login"
    exit 1
fi

echo "✅ Logged in to Supabase"
echo ""

# Deploy Edge Functions
echo "📦 Deploying Edge Functions..."
echo ""

echo "1️⃣  Deploying get-temp-key..."
supabase functions deploy get-temp-key --no-verify-jwt

echo ""
echo "2️⃣  Deploying report-usage..."
supabase functions deploy report-usage --no-verify-jwt

echo ""
echo "✅ Edge Functions deployed successfully!"
echo ""

# List deployed functions
echo "📋 Deployed functions:"
supabase functions list

echo ""
echo "🎉 Deployment complete!"
echo ""
echo "⚠️  IMPORTANT: Make sure to set these secrets in Supabase Dashboard:"
echo "  - PORTKEY_API_KEY"
echo "  - OPENAI_API_KEY"
echo "  - ANTHROPIC_API_KEY (optional)"
echo "  - GOOGLE_API_KEY (optional)"
echo ""
echo "Go to: https://supabase.com/dashboard/project/_/settings/functions"

