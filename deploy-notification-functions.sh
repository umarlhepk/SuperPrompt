#!/bin/bash

# Deploy Notification Edge Functions to Supabase
# Run this script to deploy all notification-related Edge Functions

echo "🚀 Deploying Notification Edge Functions..."
echo "==========================================="

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Please install it first:"
    echo "   npm install -g supabase"
    exit 1
fi

# Check if logged in
if ! supabase projects list &> /dev/null; then
    echo "❌ Not logged into Supabase. Please login first:"
    echo "   supabase login"
    exit 1
fi

echo ""
echo "📦 Deploying Edge Functions..."
echo ""

# Deploy create-notification function
echo "1️⃣  Deploying create-notification..."
supabase functions deploy create-notification --project-ref viewbqiflcsrjltctnpa

# Deploy broadcast-notification function
echo "2️⃣  Deploying broadcast-notification..."
supabase functions deploy broadcast-notification --project-ref viewbqiflcsrjltctnpa

# Deploy cleanup-notifications function
echo "3️⃣  Deploying cleanup-notifications..."
supabase functions deploy cleanup-notifications --project-ref viewbqiflcsrjltctnpa

echo ""
echo "✅ All Edge Functions deployed successfully!"
echo ""
echo "📚 Next steps:"
echo "   1. Test the functions in Supabase Dashboard"
echo "   2. Update your frontend to use NotificationEdgeFunctions class"
echo "   3. Set up CRON job for cleanup-notifications (optional)"
echo ""
echo "🔗 Function URLs:"
echo "   - create-notification: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/create-notification"
echo "   - broadcast-notification: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/broadcast-notification"
echo "   - cleanup-notifications: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/cleanup-notifications"
echo ""

