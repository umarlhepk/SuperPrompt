#!/bin/bash

# Setup Database for Chrome Extension
# This script runs all necessary migrations

set -e

echo "🗄️  Setting up database..."
echo ""

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Installing..."
    npm install -g supabase
fi

echo "📋 Running migrations..."
echo ""

# Run migrations in order
echo "1️⃣  Creating subscription tables..."
supabase db push --file migrations/20240226_create_subscription_tables.sql

echo ""
echo "2️⃣  Creating usage tracking function..."
supabase db push --file migrations/20240227_increment_usage_fn.sql

echo ""
echo "3️⃣  Creating notifications table..."
supabase db push --file migrations/20240228_create_notifications_table.sql

echo ""
echo "4️⃣  Creating virtual keys table..."
supabase db push --file supabase/migrations/20241030_create_virtual_keys_table.sql

echo ""
echo "✅ Database setup complete!"
echo ""

# Show tables
echo "📋 Verifying tables..."
supabase db list

echo ""
echo "🎉 Database is ready!"
echo ""
echo "⚠️  Next steps:"
echo "  1. Enable Google OAuth in Supabase Dashboard"
echo "  2. Configure Row-Level Security (RLS) policies"
echo "  3. Set up Edge Function secrets"
echo "  4. Deploy Edge Functions"

