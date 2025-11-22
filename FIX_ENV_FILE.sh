#!/bin/bash

# ========================================
# Fix .env File - Update Supabase URL
# ========================================
# 
# This script updates your .env file with the correct Supabase URL
# to fix the "Failed to fetch" error.
#

echo "🔧 Fixing .env File"
echo "==================="
echo ""

# Get the anon key from user (or use existing)
CURRENT_ANON_KEY=$(grep "VITE_SUPABASE_ANON_KEY" .env 2>/dev/null | cut -d'=' -f2 | tr -d '"' || echo "")

if [ -z "$CURRENT_ANON_KEY" ]; then
    echo "⚠️  No existing anon key found. You'll need to add it manually."
    echo ""
    echo "Get it from: https://supabase.com/dashboard/project/senpipxiwgpigxtxrfem/settings/api"
    echo ""
    read -p "Enter Supabase Anon Key: " NEW_ANON_KEY
else
    echo "✅ Found existing anon key (will keep it)"
    NEW_ANON_KEY="$CURRENT_ANON_KEY"
fi

echo ""
echo "Updating .env file..."

# Backup existing .env
if [ -f .env ]; then
    cp .env .env.backup
    echo "✅ Backed up existing .env to .env.backup"
fi

# Remove old Supabase URL lines
if [ -f .env ]; then
    grep -v "VITE_SUPABASE_URL" .env > .env.tmp
    grep -v "VITE_SUPABASE_ANON_KEY" .env.tmp > .env.tmp2
    mv .env.tmp2 .env
fi

# Add correct Supabase URL
echo "VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co" >> .env
echo "VITE_SUPABASE_ANON_KEY=$NEW_ANON_KEY" >> .env

echo ""
echo "✅ Updated .env file:"
echo "   VITE_SUPABASE_URL=https://senpipxiwgpigxtxrfem.supabase.co"
echo "   VITE_SUPABASE_ANON_KEY=*** (hidden)"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Next steps:"
echo "1. Rebuild extension: pnpm build"
echo "2. Reload extension in Chrome"
echo "3. Test sign-in"
echo ""

