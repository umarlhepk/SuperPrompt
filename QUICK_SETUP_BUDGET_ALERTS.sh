#!/bin/bash

echo "🚀 Setting up Budget Alerts for NuePrompt"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Get service role key
echo -e "${YELLOW}📝 You'll need your Supabase Service Role Key${NC}"
echo "   Find it at: https://supabase.com/dashboard/project/viewbqiflcsrjltctnpa/settings/api"
echo ""
read -p "Enter your Service Role Key: " SERVICE_ROLE_KEY

# Test the budget monitor
echo ""
echo -e "${YELLOW}🧪 Testing budget monitor...${NC}"
RESPONSE=$(curl -s -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" \
  -H "Content-Type: application/json")

echo "$RESPONSE" | jq '.'

# Check if successful
if echo "$RESPONSE" | jq -e '.status == "ok"' > /dev/null; then
  echo ""
  echo -e "${GREEN}✅ Budget monitor is working!${NC}"
  echo ""
  echo "Current costs:"
  echo "  Daily:   \$$(echo "$RESPONSE" | jq -r '.daily_cost')"
  echo "  Monthly: \$$(echo "$RESPONSE" | jq -r '.monthly_cost')"
  echo ""
  echo "Thresholds:"
  echo "  Daily warning:   \$$(echo "$RESPONSE" | jq -r '.thresholds.daily_1')"
  echo "  Daily critical:  \$$(echo "$RESPONSE" | jq -r '.thresholds.daily_2')"
  echo "  Monthly critical: \$$(echo "$RESPONSE" | jq -r '.thresholds.monthly')"
else
  echo ""
  echo -e "${YELLOW}⚠️  Budget monitor returned an error${NC}"
  echo "Check the response above for details"
  exit 1
fi

# Offer to set up automation
echo ""
echo -e "${YELLOW}🤖 Would you like to set up automated monitoring?${NC}"
echo "Options:"
echo "  1) GitHub Actions (recommended - free)"
echo "  2) Manual cron job URL (use with cron-job.org)"
echo "  3) Skip for now"
echo ""
read -p "Choose option (1-3): " OPTION

case $OPTION in
  1)
    echo ""
    echo "Creating GitHub Actions workflow..."
    mkdir -p .github/workflows
    cat > .github/workflows/budget-monitor.yml << WORKFLOW
name: Budget Monitor
on:
  schedule:
    - cron: '0 * * * *'  # Every hour
  workflow_dispatch:  # Manual trigger
jobs:
  monitor:
    runs-on: ubuntu-latest
    steps:
      - name: Check Budget
        run: |
          RESPONSE=\$(curl -s -X POST \${{ secrets.SUPABASE_URL }}/functions/v1/budget-monitor \\
            -H "Authorization: Bearer \${{ secrets.SERVICE_ROLE_KEY }}")
          echo "\$RESPONSE" | jq '.'
          
          # Check for alerts
          ALERTS=\$(echo "\$RESPONSE" | jq -r '.alerts | length')
          if [ "\$ALERTS" -gt 0 ]; then
            echo "::warning::Budget alerts detected!"
            echo "\$RESPONSE" | jq -r '.alerts[]'
          fi
WORKFLOW
    echo -e "${GREEN}✅ Created .github/workflows/budget-monitor.yml${NC}"
    echo ""
    echo "Next steps:"
    echo "  1. Commit and push this file to GitHub"
    echo "  2. Add these secrets in GitHub repo settings:"
    echo "     - SUPABASE_URL: https://viewbqiflcsrjltctnpa.supabase.co"
    echo "     - SERVICE_ROLE_KEY: (the key you just entered)"
    echo "  3. Go to Actions tab to see it run"
    ;;
  2)
    echo ""
    echo -e "${GREEN}📋 Use this URL with cron-job.org:${NC}"
    echo ""
    echo "URL: https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor"
    echo "Method: POST"
    echo "Header: Authorization: Bearer $SERVICE_ROLE_KEY"
    echo "Schedule: 0 * * * * (every hour)"
    echo ""
    echo "Go to https://cron-job.org to set it up"
    ;;
  3)
    echo ""
    echo "Skipping automation setup"
    echo "You can run manual checks anytime with:"
    echo "  curl -X POST https://viewbqiflcsrjltctnpa.supabase.co/functions/v1/budget-monitor \\"
    echo "    -H \"Authorization: Bearer YOUR_SERVICE_ROLE_KEY\""
    ;;
esac

echo ""
echo -e "${GREEN}🎉 Budget alerts are ready!${NC}"
echo ""
echo "To view alerts in database:"
echo "  SELECT * FROM budget_alerts ORDER BY created_at DESC LIMIT 10;"
