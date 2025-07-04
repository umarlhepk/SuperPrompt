# SuperPrompt Chrome Extension - Backend Implementation Roadmap

## Overview
This document provides a detailed implementation plan for completing the backend infrastructure of the SuperPrompt Chrome extension. All features listed here are currently missing and need to be implemented for production readiness.

## Priority 1: Payment Processing & Subscription Management

### 1.1 Stripe Integration Setup

**Environment Variables Required:**
```bash
STRIPE_SECRET_KEY=sk_live_... # Production key
STRIPE_WEBHOOK_SECRET=whsec_... # Webhook signing secret
STRIPE_PUBLISHABLE_KEY=pk_live_... # Frontend key
```

**Database Schema Extensions:**
```sql
-- Add to existing Supabase migration
CREATE TABLE payment_transactions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    stripe_payment_intent_id TEXT UNIQUE,
    amount INTEGER NOT NULL, -- Amount in cents
    currency TEXT DEFAULT 'usd',
    status TEXT NOT NULL, -- succeeded, failed, pending
    subscription_id UUID REFERENCES subscription_plans(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE billing_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    stripe_invoice_id TEXT UNIQUE,
    amount_paid INTEGER NOT NULL,
    period_start TIMESTAMP WITH TIME ZONE,
    period_end TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL, -- paid, open, void
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE subscription_changes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    from_plan_id UUID REFERENCES subscription_plans(id),
    to_plan_id UUID REFERENCES subscription_plans(id),
    change_type TEXT NOT NULL, -- upgrade, downgrade, cancel
    effective_date TIMESTAMP WITH TIME ZONE,
    proration_amount INTEGER, -- Amount in cents
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 1.2 API Endpoints Implementation

**File: `src/backend/api/payments.ts`**
```typescript
// POST /api/payments/create-subscription
export async function createSubscription(req: Request) {
    const { planId, customerId, paymentMethodId } = await req.json();
    
    // 1. Validate plan exists and is active
    // 2. Create Stripe customer if not exists
    // 3. Create Stripe subscription
    // 4. Update Supabase customer record
    // 5. Send confirmation email
    // 6. Return subscription details
}

// POST /api/payments/update-subscription
export async function updateSubscription(req: Request) {
    const { subscriptionId, newPlanId } = await req.json();
    
    // 1. Calculate proration
    // 2. Update Stripe subscription
    // 3. Record subscription change
    // 4. Update usage limits
    // 5. Send notification
}

// POST /api/payments/cancel-subscription
export async function cancelSubscription(req: Request) {
    const { subscriptionId, cancelAt } = await req.json();
    
    // 1. Cancel Stripe subscription
    // 2. Set customer to trial plan
    // 3. Record cancellation
    // 4. Send confirmation email
}

// POST /api/webhooks/stripe
export async function handleStripeWebhook(req: Request) {
    // Handle events:
    // - invoice.payment_succeeded
    // - invoice.payment_failed
    // - customer.subscription.updated
    // - customer.subscription.deleted
}
```

### 1.3 Stripe Service Implementation

**File: `src/backend/services/StripeService.ts`**
```typescript
import Stripe from 'stripe';

export class StripeService {
    private stripe: Stripe;
    
    constructor(secretKey: string) {
        this.stripe = new Stripe(secretKey, {
            apiVersion: '2023-10-16'
        });
    }
    
    async createCustomer(email: string, name: string): Promise<Stripe.Customer> {
        // Implementation
    }
    
    async createSubscription(customerId: string, priceId: string): Promise<Stripe.Subscription> {
        // Implementation
    }
    
    async updateSubscription(subscriptionId: string, newPriceId: string): Promise<Stripe.Subscription> {
        // Implementation with proration
    }
    
    async cancelSubscription(subscriptionId: string, cancelAt?: number): Promise<Stripe.Subscription> {
        // Implementation
    }
    
    async retrieveInvoices(customerId: string): Promise<Stripe.Invoice[]> {
        // Implementation
    }
}
```

## Priority 2: Analytics Backend Infrastructure

### 2.1 Analytics Database Schema

```sql
CREATE TABLE analytics_events (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    event_type TEXT NOT NULL, -- prompt_optimized, template_used, integration_connected
    event_data JSONB,
    platform TEXT, -- chatgpt, claude, gemini, etc.
    session_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE usage_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    date DATE NOT NULL,
    prompts_optimized INTEGER DEFAULT 0,
    templates_used INTEGER DEFAULT 0,
    ai_tokens_consumed INTEGER DEFAULT 0,
    platforms_used TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(customer_id, date)
);

CREATE TABLE performance_metrics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL,
    response_time_ms INTEGER,
    success_rate DECIMAL(5,2),
    error_rate DECIMAL(5,2),
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_analytics_events_customer_date ON analytics_events(customer_id, created_at);
CREATE INDEX idx_usage_analytics_customer_date ON usage_analytics(customer_id, date);
CREATE INDEX idx_performance_metrics_date ON performance_metrics(date, event_type);
```

### 2.2 Analytics Service Implementation

**File: `src/backend/services/AnalyticsService.ts`**
```typescript
export class AnalyticsService {
    private supabase: SupabaseClient;
    
    async trackEvent(customerId: string, eventType: string, eventData: any, platform?: string): Promise<void> {
        // Track individual events
        // Update daily usage counters
        // Update performance metrics
    }
    
    async getUsageStats(customerId: string, dateRange: { from: Date, to: Date }): Promise<UsageStats> {
        // Aggregate usage data for dashboard
    }
    
    async getPerformanceMetrics(dateRange: { from: Date, to: Date }): Promise<PerformanceMetrics> {
        // System-wide performance metrics
    }
    
    async generateUsageReport(customerId: string, period: 'daily' | 'weekly' | 'monthly'): Promise<UsageReport> {
        // Detailed usage reports for customers
    }
}
```

### 2.3 Analytics API Endpoints

**File: `src/backend/api/analytics.ts`**
```typescript
// GET /api/analytics/usage-stats
export async function getUsageStats(req: Request) {
    const { customerId, from, to } = req.query;
    // Return aggregated usage statistics
}

// POST /api/analytics/track-event
export async function trackEvent(req: Request) {
    const { eventType, eventData, platform } = await req.json();
    // Track user events for analytics
}

// GET /api/analytics/dashboard
export async function getDashboardData(req: Request) {
    const { customerId } = req.query;
    // Return dashboard analytics data
}
```

## Priority 3: Real-time Notification System

### 3.1 Notification Database Schema

```sql
CREATE TABLE notifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    type TEXT NOT NULL, -- billing, security, feature, system
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    action_url TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    priority TEXT DEFAULT 'normal', -- low, normal, high, urgent
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notification_preferences (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    billing_notifications BOOLEAN DEFAULT TRUE,
    security_notifications BOOLEAN DEFAULT TRUE,
    feature_notifications BOOLEAN DEFAULT TRUE,
    marketing_notifications BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(customer_id)
);

CREATE TABLE email_queue (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    email_type TEXT NOT NULL,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    html_content TEXT NOT NULL,
    status TEXT DEFAULT 'pending', -- pending, sent, failed
    attempts INTEGER DEFAULT 0,
    max_attempts INTEGER DEFAULT 3,
    scheduled_for TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    sent_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3.2 Notification Service Implementation

**File: `src/backend/services/NotificationService.ts`**
```typescript
export class NotificationService {
    private supabase: SupabaseClient;
    private emailService: EmailService;
    
    async createNotification(customerId: string, notification: CreateNotificationInput): Promise<Notification> {
        // Create in-app notification
        // Check user preferences
        // Queue email if enabled
        // Send real-time update via WebSocket
    }
    
    async getNotifications(customerId: string, limit: number = 50): Promise<Notification[]> {
        // Get paginated notifications
    }
    
    async markAsRead(notificationId: string, customerId: string): Promise<void> {
        // Mark notification as read
    }
    
    async updatePreferences(customerId: string, preferences: NotificationPreferences): Promise<void> {
        // Update notification preferences
    }
    
    async sendEmailNotification(customerId: string, emailType: string, templateData: any): Promise<void> {
        // Queue email for sending
    }
}
```

### 3.3 Email Service Implementation

**File: `src/backend/services/EmailService.ts`**
```typescript
import { Resend } from 'resend';

export class EmailService {
    private resend: Resend;
    
    constructor(apiKey: string) {
        this.resend = new Resend(apiKey);
    }
    
    async sendWelcomeEmail(email: string, name: string): Promise<void> {
        // Send welcome email template
    }
    
    async sendSubscriptionConfirmation(email: string, planName: string): Promise<void> {
        // Send subscription confirmation
    }
    
    async sendBillingNotification(email: string, amount: number, dueDate: Date): Promise<void> {
        // Send billing notification
    }
    
    async sendSecurityAlert(email: string, alertType: string): Promise<void> {
        // Send security alerts
    }
    
    async processEmailQueue(): Promise<void> {
        // Process pending emails in queue
        // Should be called by cron job
    }
}
```

## Priority 4: Admin Dashboard Backend

### 4.1 Admin Database Schema

```sql
CREATE TABLE admin_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    role TEXT NOT NULL DEFAULT 'admin', -- admin, super_admin
    permissions TEXT[] DEFAULT ARRAY['read_users', 'read_analytics'],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE admin_audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_user_id UUID REFERENCES admin_users(id),
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL, -- user, subscription, system
    resource_id TEXT,
    details JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE system_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    key TEXT UNIQUE NOT NULL,
    value JSONB NOT NULL,
    description TEXT,
    updated_by UUID REFERENCES admin_users(id),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4.2 Admin API Endpoints

**File: `src/backend/api/admin.ts`**
```typescript
// GET /api/admin/users
export async function getUsers(req: Request) {
    // Paginated user list with filters
    // Requires admin authentication
}

// POST /api/admin/users/:id/suspend
export async function suspendUser(req: Request) {
    // Suspend user account
    // Log admin action
}

// GET /api/admin/analytics/overview
export async function getAnalyticsOverview(req: Request) {
    // System-wide analytics for admin dashboard
}

// POST /api/admin/settings
export async function updateSystemSettings(req: Request) {
    // Update system configuration
}

// GET /api/admin/audit-logs
export async function getAuditLogs(req: Request) {
    // Get admin action audit logs
}
```

## Priority 5: Template Marketplace Backend

### 5.1 Marketplace Database Schema

```sql
CREATE TABLE template_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE marketplace_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    content TEXT NOT NULL,
    category_id UUID REFERENCES template_categories(id),
    author_id UUID REFERENCES customers(id),
    is_official BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT FALSE,
    price_cents INTEGER DEFAULT 0, -- 0 for free templates
    download_count INTEGER DEFAULT 0,
    rating_average DECIMAL(3,2) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE template_purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    template_id UUID REFERENCES marketplace_templates(id),
    amount_paid INTEGER NOT NULL,
    purchased_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(customer_id, template_id)
);

CREATE TABLE template_ratings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    customer_id UUID REFERENCES customers(id),
    template_id UUID REFERENCES marketplace_templates(id),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(customer_id, template_id)
);
```

### 5.2 Marketplace API Endpoints

**File: `src/backend/api/marketplace.ts`**
```typescript
// GET /api/marketplace/templates
export async function getMarketplaceTemplates(req: Request) {
    // Browse marketplace templates with filters
}

// POST /api/marketplace/templates/:id/purchase
export async function purchaseTemplate(req: Request) {
    // Purchase paid template
}

// POST /api/marketplace/templates/:id/rate
export async function rateTemplate(req: Request) {
    // Rate and review template
}

// POST /api/marketplace/templates/submit
export async function submitTemplate(req: Request) {
    // Submit template for marketplace review
}
```

## Implementation Timeline

### Week 1-2: Payment Processing
- Set up Stripe integration
- Implement subscription management
- Create webhook handlers
- Test payment flows

### Week 3-4: Analytics Infrastructure
- Create analytics database schema
- Implement event tracking
- Build analytics API endpoints
- Create usage reporting

### Week 5-6: Notification System
- Set up notification database
- Implement email service
- Create notification API
- Build real-time delivery

### Week 7-8: Admin Dashboard
- Create admin authentication
- Build admin API endpoints
- Implement audit logging
- Create system settings management

### Week 9-10: Template Marketplace
- Design marketplace schema
- Implement marketplace API
- Create template submission flow
- Build rating/review system

## Environment Setup

### Required Environment Variables
```bash
# Existing
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_PORTKEY_API_KEY=your_portkey_key

# New Requirements
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
RESEND_API_KEY=re_...
ADMIN_SECRET_KEY=your_admin_secret
MARKETPLACE_COMMISSION_RATE=0.3 # 30% commission
```

### Package Dependencies to Add
```json
{
  "stripe": "^14.0.0",
  "resend": "^2.0.0",
  "@supabase/realtime-js": "^2.8.0",
  "ws": "^8.14.0",
  "cron": "^3.0.0"
}
```

## Security Considerations

### Payment Security
- Use Stripe's secure tokenization
- Never store payment card data
- Implement webhook signature verification
- Use HTTPS for all payment endpoints

### Admin Security
- Implement role-based access control
- Use strong admin authentication
- Log all admin actions
- Implement IP allowlisting for admin access

### Data Protection
- Encrypt sensitive customer data
- Implement proper RLS policies
- Use secure session management
- Regular security audits

## Monitoring & Observability

### Logging Strategy
- Structured logging for all API endpoints
- Error tracking with stack traces
- Performance monitoring
- User activity logs

### Metrics to Track
- Payment success/failure rates
- API response times
- User engagement metrics
- System error rates
- Template marketplace activity

### Alerting Setup
- Payment processing failures
- High error rates
- Subscription cancellations
- Security violations
- System performance degradation

## Next Steps

1. **Choose Implementation Priority**: Start with payment processing as it's critical for monetization
2. **Set up Development Environment**: Configure all required environment variables
3. **Create Development Branch**: Use git branching for each feature implementation
4. **Implement MVP Version**: Start with basic functionality and iterate
5. **Testing Strategy**: Implement comprehensive testing for each component
6. **Production Deployment**: Plan phased rollout with monitoring

This roadmap provides a complete implementation plan for all missing backend features. Each section includes detailed technical specifications, database schemas, API designs, and implementation guidance. 