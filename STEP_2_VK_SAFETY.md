# Step 2: Virtual Key Safety Implementation

## Overview
Making virtual keys safe, predictable, and plan-aware.

## Current State (from DB)
- **Plans**: Trial (50), Starter (200), Plus (600), Pro (1200) prompts/month
- **VK Table**: Has `usage_limit`, `usage_count`, `expires_at`, `is_active`, `metadata`
- **Current TTL**: 60 minutes (already set in ai-proxy)

## What We're Implementing

### 1. Per-VK Power Limits ✅
- **Max tokens per request**:
  - Trial/Starter: 1000 tokens
  - Plus/Pro: 2000 tokens
- **Max requests per minute**: 5 per VK (prevents abuse)

### 2. Short VK TTL ✅
- **Current**: 60 minutes (already implemented)
- **Enhancement**: Add cleanup of expired VKs

### 3. Model Scoping Per Plan 🔄
- **Trial**: Groq `llama-3.1-70b-versatile` (free, fast)
- **Starter/Plus/Pro**: OpenAI `gpt-4o-mini` (current default)
- **Enforcement**: In ai-proxy based on user's plan

### 4. Require Login ✅
- **Already enforced**: JWT verification in ai-proxy

### 5. Auto-Fail on Repeated Errors 🔄
- Track VK failures in metadata
- After 3 consecutive 401s/500s: mark VK as inactive
- Return friendly error: "AI temporarily down. Please try again in a few minutes."

## Implementation Plan

1. Add schema for VK error tracking
2. Update ai-proxy to:
   - Check user's plan
   - Enforce token limits based on plan
   - Route to Groq for Trial users
   - Track VK failures and auto-disable
3. Add cleanup function for expired VKs
4. Test all scenarios


