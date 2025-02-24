# Detailed Technical Implementation

## 1. Core Processing Pipeline Architecture

### 1.1 Custom Chain Implementation
Rather than using the full LangChain.js library, implement a lightweight custom version of just the three key chains:

```typescript
// Core types
type AnalysisResult = {
  tone: string;
  persona: string | null;
  intent: string;
  sentiment: string;
  keywords: string[];
};

// Chain interfaces
interface GuardChain {
  validate(input: string): Promise<{ safe: boolean; reason?: string }>;
}

interface IntentSentimentChain {
  analyze(input: string, autodetect: boolean, userPersona?: string): Promise<AnalysisResult>;
}

interface PromptRefinementChain {
  refine(
    input: string, 
    analysis: AnalysisResult, 
    userPreferences: UserPreferences
  ): Promise<string>;
}
```

### 1.2 Edge Function Implementation
Create Supabase Edge Functions for each major operation:

1. **validateInput.ts**
```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { OpenAI } from 'https://esm.sh/openai@4.0.0';

const openai = new OpenAI({
  apiKey: Deno.env.get('OPENAI_API_KEY')
});

serve(async (req) => {
  const { input } = await req.json();
  
  try {
    const moderation = await openai.moderations.create({ input });
    const isFlagged = moderation.results[0].flagged;
    
    return new Response(
      JSON.stringify({ 
        safe: !isFlagged,
        reason: isFlagged ? 'Content flagged by moderation' : undefined
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

2. **analyzePrompt.ts**
```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { OpenAI } from 'https://esm.sh/openai@4.0.0';

const openai = new OpenAI({
  apiKey: Deno.env.get('OPENAI_API_KEY')
});

serve(async (req) => {
  const { input, autodetect, userPersona } = await req.json();
  
  // Construct system prompt based on mode
  let systemPrompt = "Analyze the following prompt for tone, intent, sentiment, and keywords.";
  if (!autodetect && userPersona) {
    systemPrompt += ` Consider that the user identifies as: ${userPersona}`;
  }
  
  try {
    const analysis = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input }
      ],
      response_format: { type: "json_object" }
    });
    
    // Parse JSON response
    const result = JSON.parse(analysis.choices[0].message.content);
    
    return new Response(
      JSON.stringify(result),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

3. **refinePrompt.ts**
```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { OpenAI } from 'https://esm.sh/openai@4.0.0';

const openai = new OpenAI({
  apiKey: Deno.env.get('OPENAI_API_KEY')
});

serve(async (req) => {
  const { input, analysis, userPreferences } = await req.json();
  
  // Construct refinement prompt
  const systemPrompt = `
    You are an expert AI prompt engineer. Refine the user's prompt to be more effective.
    
    Tone: ${analysis.tone}
    Persona: ${analysis.persona || 'None specified'}
    Intent: ${analysis.intent}
    Sentiment: ${analysis.sentiment}
    Keywords: ${analysis.keywords.join(', ')}
    
    User preferences: ${JSON.stringify(userPreferences)}
    
    Provide only the refined prompt without additional commentary.
  `;
  
  try {
    const refinement = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: input }
      ]
    });
    
    return new Response(
      JSON.stringify({ 
        refined: refinement.choices[0].message.content
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

## 2. Chrome Extension Architecture

### 2.1 File Structure
```
/src
  /background
    background.ts
  /content
    content.tsx
    FloatingButton.tsx
    EnhanceOverlay.tsx
  /popup
    popup.tsx
    /components
      Dashboard.tsx
      PersonaManager.tsx
      PlatformIntegration.tsx
      Settings.tsx
  /lib
    /api
      supabase.ts
      chains.ts
    /hooks
      useAnalysis.ts
      useRefinement.ts
      useCredits.ts
    /utils
      storage.ts
      domManipulation.ts
  /types
    index.ts
```

### 2.2 State Management
Use a combination of:
1. Chrome Storage for persistent data
2. React Context for state sharing
3. SWR or React Query for data fetching and caching

```typescript
// creditContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { getCredits, updateCredits } from '../lib/api/supabase';

interface CreditContextType {
  credits: number;
  tier: 'free' | 'standard' | 'pro';
  usagePercentage: number;
  useCredits: (amount: number) => Promise<boolean>;
  refreshCredits: () => Promise<void>;
}

const CreditContext = createContext<CreditContextType | null>(null);

export const CreditProvider = ({ children }) => {
  const [credits, setCredits] = useState(0);
  const [tier, setTier] = useState<'free' | 'standard' | 'pro'>('free');
  
  // Get max credits based on tier
  const getMaxCredits = () => {
    switch (tier) {
      case 'free': return 40;
      case 'standard': return 400;
      case 'pro': return 1200;
      default: return 40;
    }
  };
  
  const usagePercentage = (credits / getMaxCredits()) * 100;
  
  // Fetch initial credit data
  useEffect(() => {
    refreshCredits();
  }, []);
  
  const refreshCredits = async () => {
    const data = await getCredits();
    setCredits(data.credits);
    setTier(data.tier);
  };
  
  const useCredits = async (amount: number) => {
    if (credits < amount) return false;
    
    // Optimistic update
    setCredits(prev => prev - amount);
    
    try {
      await updateCredits(-amount);
      return true;
    } catch (error) {
      // Revert on error
      setCredits(prev => prev + amount);
      console.error("Failed to use credits:", error);
      return false;
    }
  };
  
  return (
    <CreditContext.Provider value={{ 
      credits, 
      tier, 
      usagePercentage, 
      useCredits, 
      refreshCredits
    }}>
      {children}
    </CreditContext.Provider>
  );
};

export const useCredits = () => {
  const context = useContext(CreditContext);
  if (!context) throw new Error('useCredits must be used within a CreditProvider');
  return context;
};
```

### 2.3 API Integration
Create hooks for the main operations:

```typescript
// useAnalysis.ts
import useSWR from 'swr';
import { supabase } from '../api/supabase';
import { useCredits } from './useCredits';

export function useAnalysis(
  input: string, 
  autodetect: boolean,
  userPersona?: string
) {
  const { useCredits } = useCredits();
  
  const fetcher = async () => {
    // Check if we have enough credits
    const hasCredits = await useCredits(4);
    if (!hasCredits) {
      throw new Error('Not enough credits');
    }
    
    // Call the edge function
    const { data, error } = await supabase.functions.invoke('analyzePrompt', {
      body: { input, autodetect, userPersona }
    });
    
    if (error) throw new Error(error.message);
    return data;
  };
  
  const { data, error, mutate } = useSWR(
    input ? ['analysis', input, autodetect, userPersona] : null,
    fetcher,
    { revalidateOnFocus: false }
  );
  
  return {
    analysis: data,
    isLoading: !error && !data,
    isError: error,
    refreshAnalysis: mutate
  };
}
```

# Detailed Monetization Strategy

## 1. Subscription Tiers Implementation

### 1.1 Database Schema
```sql
-- Supabase database schema

-- User profiles
create table profiles (
  id uuid references auth.users on delete cascade,
  email text unique,
  tier text default 'free',
  credits int default 40,
  created_at timestamp with time zone default now(),
  subscription_id text,
  subscription_status text,
  primary key (id)
);

-- Credit transactions
create table credit_transactions (
  id uuid default uuid_generate_v4(),
  user_id uuid references profiles(id),
  amount int not null,
  reason text not null,
  created_at timestamp with time zone default now(),
  primary key (id)
);

-- Referral tracking
create table referrals (
  id uuid default uuid_generate_v4(),
  referrer_id uuid references profiles(id),
  referred_id uuid references profiles(id),
  status text default 'pending',
  bonus_applied boolean default false,
  created_at timestamp with time zone default now(),
  primary key (id)
);
```

### 1.2 Payment Processing

Use Stripe for subscription management:

```typescript
// src/lib/api/stripe.ts
import { supabase } from './supabase';

export async function createCheckoutSession(tier: 'standard' | 'pro', interval: 'month' | 'year') {
  const { data, error } = await supabase.functions.invoke('create-checkout-session', {
    body: { tier, interval }
  });
  
  if (error) throw new Error(error.message);
  return data.url;
}

export async function createCreditPurchaseSession(creditPackage: '400' | '1200') {
  const { data, error } = await supabase.functions.invoke('create-credit-purchase-session', {
    body: { creditPackage }
  });
  
  if (error) throw new Error(error.message);
  return data.url;
}
```

## 2. Credit System Implementation

### 2.1 Credit Usage Logic
```typescript
// src/lib/api/credits.ts
import { supabase } from './supabase';

export async function useCredits(amount: number, operation: string): Promise<boolean> {
  const { data, error } = await supabase.functions.invoke('use-credits', {
    body: { amount, operation }
  });
  
  if (error) {
    console.error("Failed to use credits:", error);
    return false;
  }
  
  return data.success;
}
```

### 2.2 Credit Management Edge Function
```typescript
// supabase/functions/use-credits/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.31.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') as string,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string
);

serve(async (req) => {
  // Get the current user
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  const { data: { user }, error: userError } = await supabase.auth.getUser(token);
  if (userError || !user) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized', details: userError?.message }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Get request params
  const { amount, operation } = await req.json();
  
  // Begin transaction
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('credits')
    .eq('id', user.id)
    .single();
  
  if (profileError) {
    return new Response(
      JSON.stringify({ error: 'Failed to get profile', details: profileError.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  if (profile.credits < amount) {
    return new Response(
      JSON.stringify({ success: false, reason: 'insufficient_credits' }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Update credits
  const { error: updateError } = await supabase
    .from('profiles')
    .update({ credits: profile.credits - amount })
    .eq('id', user.id);
  
  if (updateError) {
    return new Response(
      JSON.stringify({ error: 'Failed to update credits', details: updateError.message }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Record transaction
  const { error: transactionError } = await supabase
    .from('credit_transactions')
    .insert({
      user_id: user.id,
      amount: -amount,
      reason: operation
    });
  
  if (transactionError) {
    console.error('Failed to record transaction:', transactionError);
    // We don't fail the request if just the transaction recording fails
  }
  
  return new Response(
    JSON.stringify({ success: true, remaining: profile.credits - amount }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
```

## 3. Referral System Implementation

### 3.1 Generate Referral Link
```typescript
// src/lib/api/referrals.ts
import { supabase } from './supabase';

export async function generateReferralCode(): Promise<string> {
  const { data, error } = await supabase.functions.invoke('generate-referral-code');
  
  if (error) throw new Error(error.message);
  return data.code;
}

export function buildReferralLink(code: string): string {
  return `https://your-extension-website.com/?ref=${code}`;
}
```

### 3.2 Process Referral During Signup
```typescript
// src/components/Signup.tsx
import { useEffect } from 'react';
import { supabase } from '../lib/api/supabase';

export function Signup() {
  // Check for referral code in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const referralCode = params.get('ref');
    
    if (referralCode) {
      // Store in local storage to use after signup
      localStorage.setItem('referralCode', referralCode);
    }
  }, []);
  
  const handleSignup = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    
    if (error) {
      // Handle error
      return;
    }
    
    // Apply referral if exists
    const referralCode = localStorage.getItem('referralCode');
    if (referralCode) {
      await supabase.functions.invoke('apply-referral', {
        body: { 
          referralCode,
          newUserId: data.user.id
        }
      });
      
      // Clear the stored code
      localStorage.removeItem('referralCode');
    }
  };
  
  // Rest of component...
}
```

### 3.3 Referral Processing Edge Function
```typescript
// supabase/functions/apply-referral/index.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.31.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') as string,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string
);

serve(async (req) => {
  const { referralCode, newUserId } = await req.json();
  
  // Find the referrer
  const { data: referrer, error: referrerError } = await supabase
    .from('referral_codes')
    .select('user_id')
    .eq('code', referralCode)
    .single();
  
  if (referrerError) {
    return new Response(
      JSON.stringify({ error: 'Invalid referral code' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Create referral record
  const { error: referralError } = await supabase
    .from('referrals')
    .insert({
      referrer_id: referrer.user_id,
      referred_id: newUserId,
      status: 'completed'
    });
  
  if (referralError) {
    return new Response(
      JSON.stringify({ error: 'Failed to record referral' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Add credits to referrer
  const { error: creditError } = await supabase
    .rpc('add_credits', { 
      user_id: referrer.user_id,
      amount: 40,
      reason: 'referral_bonus'
    });
  
  if (creditError) {
    console.error('Failed to add referral credits:', creditError);
    // We still consider the operation successful
  }
  
  return new Response(
    JSON.stringify({ success: true }),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
```

## 4. Usage Analytics Implementation

Track detailed usage to inform future pricing strategies:

```typescript
// src/lib/analytics.ts
import { supabase } from './api/supabase';

export async function trackEvent(
  eventType: 'refinement' | 'analysis' | 'subscription' | 'credit_purchase',
  metadata: Record<string, any>
) {
  await supabase
    .from('analytics_events')
    .insert({
      event_type: eventType,
      user_id: supabase.auth.user()?.id,
      metadata
    });
}
```

## 5. Free Tier Rate Limiting

Implement progressive rate limiting for free tier:

```typescript
// supabase/functions/validateApiLimits.ts
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.31.0';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') as string,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') as string
);

// Check if user has exceeded rate limits
async function checkRateLimits(userId, tier) {
  // Get usage within last 24 hours
  const oneDayAgo = new Date();
  oneDayAgo.setDate(oneDayAgo.getDate() - 1);
  
  const { data, error } = await supabase
    .from('credit_transactions')
    .select('amount')
    .eq('user_id', userId)
    .gte('created_at', oneDayAgo.toISOString())
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Failed to check rate limits:', error);
    return { allowed: true }; // Fail open
  }
  
  // Calculate usage
  const usageInLast24h = data.reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  
  // Define tier limits
  const limits = {
    'free': {
      dailyLimit: 40, // 10 refinements per day
      minuteRate: 3   // 3 requests per minute
    },
    'standard': {
      dailyLimit: 400,
      minuteRate: 10
    },
    'pro': {
      dailyLimit: 1200,
      minuteRate: 20
    }
  };
  
  const tierLimits = limits[tier] || limits.free;
  
  // Check if daily limit exceeded
  if (usageInLast24h >= tierLimits.dailyLimit) {
    return {
      allowed: false,
      reason: 'daily_limit_exceeded',
      limit: tierLimits.dailyLimit,
      usage: usageInLast24h
    };
  }
  
  // Check rate per minute
  const oneMinuteAgo = new Date();
  oneMinuteAgo.setMinutes(oneMinuteAgo.getMinutes() - 1);
  
  const recentRequests = data.filter(tx => 
    new Date(tx.created_at) >= oneMinuteAgo
  ).length;
  
  if (recentRequests >= tierLimits.minuteRate) {
    return {
      allowed: false,
      reason: 'rate_limit_exceeded',
      limit: tierLimits.minuteRate,
      usage: recentRequests
    };
  }
  
  return { allowed: true };
}

serve(async (req) => {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  const { data: { user }, error: userError } = await supabase.auth.getUser(token);
  if (userError || !user) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Get user tier
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single();
  
  if (profileError) {
    return new Response(
      JSON.stringify({ error: 'Profile not found' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
  
  // Check limits
  const limitCheck = await checkRateLimits(user.id, profile.tier);
  
  return new Response(
    JSON.stringify(limitCheck),
    { headers: { 'Content-Type': 'application/json' } }
  );
});
```
