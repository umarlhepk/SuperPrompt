# SuperPrompt System Architecture Documentation

## Overview

SuperPrompt is built on a sophisticated multi-layered architecture that combines Chrome Extension Manifest V3, React frontend, Supabase backend, and AI service integrations. This document provides comprehensive coverage of the system's architectural design, component interactions, and technical implementation.

## High-Level Architecture

### System Components Overview

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              SuperPrompt System                                 │
├─────────────────────────────────────────────────────────────────────────────────┤
│  Chrome Extension Layer    │  Frontend Layer      │  Backend Services Layer     │
│  ├─ Manifest V3           │  ├─ React 19 UI      │  ├─ Supabase Database       │
│  ├─ Service Worker        │  ├─ Zustand State     │  ├─ PortkeyAI Gateway       │
│  ├─ Content Scripts       │  ├─ Component Library│  ├─ Google OAuth            │
│  ├─ Background Script     │  ├─ Authentication   │  ├─ Real-time Subscriptions │
│  └─ Popup Interface       │  ├─ Global Trigger   │  └─ Notification System     │
│                           │  └─ Notification UI  │                             │
└─────────────────────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
User Interaction → Chrome Extension → React Frontend → State Management → Backend Services → External APIs
```

## Chrome Extension Architecture

### Manifest V3 Implementation

#### Core Manifest Configuration
```json
{
  "manifest_version": 3,
  "name": "nueway.ai",
  "description": "AI-powered prompt enhancement for various platforms",
  "version": "1.0.0",
  "permissions": [
    "storage",
    "identity", 
    "tabs",
    "activeTab"
  ],
  "host_permissions": [
    "https://*.supabase.co/*",
    "https://*.googleapis.com/*",
    "https://api.portkey.ai/*",
    "<all_urls>"
  ],
  "background": {
    "service_worker": "entrypoints/background.ts",
    "type": "module"
  },
  "content_scripts": [
    {
      "matches": ["<all_urls>"],
      "js": ["entrypoints/content-script.content.ts"],
      "css": ["entrypoints/content-script.content/style.css"]
    }
  ],
  "action": {
    "default_popup": "entrypoints/popup/index.html"
  }
}
```

#### Service Worker Architecture
```typescript
// entrypoints/background.ts
export default defineBackground(() => {
  // Authentication management
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    switch (message.type) {
      case 'SUPABASE_SIGN_IN':
        handleSupabaseSignIn(message, sendResponse);
        break;
      case 'SUPABASE_SIGN_OUT':
        handleSupabaseSignOut(message, sendResponse);
        break;
      case 'REFRESH_TOKEN':
        handleTokenRefresh(message, sendResponse);
        break;
      case 'RECOVER_SESSION':
        handleSessionRecovery(message, sendResponse);
        break;
    }
  });

  // Token refresh interval (every 60 seconds)
  setInterval(async () => {
    await refreshTokensIfNeeded();
  }, 60 * 1000);
});
```

#### Content Script Architecture
```typescript
// entrypoints/content-script.content.ts
export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    // Global trigger system initialization
    initializeGlobalTrigger();
    
    // Text detection and enhancement
    setupTextDetection();
    
    // Visual feedback system
    setupVisualFeedback();
    
    // Event handling
    setupEventHandlers();
  }
});
```

## Frontend Architecture

### React Component Hierarchy

```
App (Root Component)
├── AuthProvider (Authentication Context)
├── ThemeProvider (Theme Management)
├── NotificationProvider (Notification Context)
├── Header (Navigation & User Info)
├── ExpandableTabs (Tab Navigation)
│   ├── DashboardTab (Main Dashboard)
│   ├── IntegrationsTab (Platform Settings)
│   └── SettingsTab (User Preferences)
├── NotificationCenter (Real-time Notifications)
└── Toaster (Toast Notifications)
```

### State Management Architecture

#### Zustand Store Structure
```typescript
// Core stores
interface AuthStore {
  user: DatabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

interface SettingsStore {
  enabledPlatforms: string[];
  qualityLevel: 'basic' | 'standard' | 'expert';
  theme: 'light' | 'dark' | 'system';
  notifications: boolean;
  updateSettings: (settings: Partial<Settings>) => void;
}

interface NotificationStore {
  notifications: NotificationItem[];
  unreadCount: number;
  urgentCount: number;
  addNotification: (notification: NotificationItem) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

interface UserStore {
  profile: UserProfile;
  usage: UsageStats;
  subscription: SubscriptionInfo;
  updateProfile: (profile: Partial<UserProfile>) => void;
  incrementUsage: () => void;
}
```

#### State Persistence
```typescript
// Chrome storage integration
const useChromeStorage = <T>(key: string, defaultValue: T) => {
  const [value, setValue] = useState<T>(defaultValue);
  
  useEffect(() => {
    // Load from Chrome storage
    chrome.storage.local.get([key], (result) => {
      if (result[key] !== undefined) {
        setValue(result[key]);
      }
    });
  }, [key]);
  
  const updateValue = (newValue: T) => {
    setValue(newValue);
    chrome.storage.local.set({ [key]: newValue });
  };
  
  return [value, updateValue] as const;
};
```

## Backend Architecture

### Supabase Integration

#### Database Schema Architecture
```sql
-- Core user management
CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id text UNIQUE NOT NULL,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  avatar_url text,
  google_id text UNIQUE NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Subscription management
CREATE TABLE subscriptions (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_name TEXT REFERENCES plans(name),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  PRIMARY KEY (user_id)
);

-- Usage tracking
CREATE TABLE prompt_usage (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cycle_start TIMESTAMP WITH TIME ZONE DEFAULT date_trunc('month', NOW()),
  used INTEGER DEFAULT 0,
  PRIMARY KEY (user_id, cycle_start)
);

-- Notification system
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  priority text CHECK (priority IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  is_read boolean DEFAULT false,
  category text CHECK (category IN ('system', 'security', 'billing', 'feature', 'maintenance')),
  action_url text,
  action_label text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  read_at timestamp with time zone
);
```

#### Real-time Architecture
```typescript
// Real-time subscription management
class RealtimeManager {
  private subscriptions: Map<string, RealtimeChannel> = new Map();
  
  subscribeToNotifications(userId: string, callback: (payload: any) => void) {
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, callback)
      .subscribe();
      
    this.subscriptions.set(`notifications:${userId}`, channel);
    return () => this.unsubscribe(`notifications:${userId}`);
  }
  
  private unsubscribe(key: string) {
    const channel = this.subscriptions.get(key);
    if (channel) {
      channel.unsubscribe();
      this.subscriptions.delete(key);
    }
  }
}
```

### Authentication Architecture

#### Hybrid Authentication System
```typescript
// lib/hybrid-auth.ts
export class HybridAuthManager {
  private static readonly GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v2/userinfo';
  
  static async authenticate(): Promise<{ token: string; userInfo: GoogleUserInfo }> {
    const approaches = [
      // Approach 1: Simple Chrome Identity (Supabase recommended)
      async () => await SimpleChromeIdentity.authenticate(),
      // Approach 2: Fallback Web OAuth
      async () => await FallbackOAuth.authenticate()
    ];
    
    for (const approach of approaches) {
      try {
        return await approach();
      } catch (error) {
        console.warn('Authentication approach failed:', error);
      }
    }
    throw new Error('All authentication approaches failed');
  }
  
  static async refreshToken(): Promise<AuthSession> {
    // Multi-strategy token refresh
    const strategies = [
      () => this.refreshFromSupabase(),
      () => this.refreshFromChrome(),
      () => this.refreshFromStorage()
    ];
    
    for (const strategy of strategies) {
      try {
        return await strategy();
      } catch (error) {
        console.warn('Token refresh strategy failed:', error);
      }
    }
    throw new Error('All token refresh strategies failed');
  }
}
```

#### Session Management
```typescript
// lib/auth-manager.ts
export class AuthManager {
  private static instance: AuthManager | null = null;
  private state: AuthState;
  private listeners: Set<(state: AuthState) => void> = new Set();
  
  static getInstance(): AuthManager {
    if (!this.instance) {
      this.instance = new AuthManager();
    }
    return this.instance;
  }
  
  async signIn(): Promise<void> {
    this.setState({ isLoading: true, error: null });
    
    try {
      const { token, userInfo } = await HybridAuthManager.authenticate();
      const session = await this.createSupabaseSession(token, userInfo);
      await this.storeSession(session);
      
      this.setState({
        user: session.user,
        isAuthenticated: true,
        isLoading: false
      });
    } catch (error) {
      this.setState({
        error: error.message,
        isLoading: false
      });
    }
  }
  
  private async createSupabaseSession(token: string, userInfo: GoogleUserInfo): Promise<AuthSession> {
    // Create or update user in Supabase
    const { data: user, error } = await supabase
      .from('users')
      .upsert({
        google_id: userInfo.id,
        email: userInfo.email,
        full_name: userInfo.name,
        avatar_url: userInfo.picture,
        customer_id: `cust_${userInfo.id}_${Date.now()}`
      })
      .select()
      .single();
      
    if (error) throw error;
    
    return {
      user,
      accessToken: token,
      refreshToken: token,
      expiresAt: Date.now() + (60 * 60 * 1000) // 1 hour
    };
  }
}
```

## AI Integration Architecture

### PortkeyAI Integration

#### Service Architecture
```typescript
// lib/services/portkey-service.ts
export class PortkeyService {
  private client: Portkey;
  private projectName: string;
  
  constructor() {
    this.client = new Portkey({
      apiKey: import.meta.env.VITE_PORTKEY_API_KEY,
      baseURL: 'https://api.portkey.ai/v1'
    });
    this.projectName = import.meta.env.VITE_PORTKEY_PROJECT_NAME || 'APG test';
  }
  
  async refinePrompt(userInput: string, enhancementTarget: string): Promise<string> {
    try {
      const response = await this.client.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are SuperPrompt AI, an advanced prompt optimization specialist. Your role is to transform user inputs into highly effective, clear, and actionable prompts that will produce superior results from AI systems.

CORE PRINCIPLES:
- Transform vague inputs into specific, actionable requests
- Add essential context and requirements that users often forget
- Maintain the user's original intent while significantly improving clarity
- Structure outputs for optimal AI comprehension and response quality
- Include appropriate specificity levels for the task complexity

OPTIMIZATION TECHNIQUES:
- Add missing context and background information
- Specify desired output format and structure
- Include relevant constraints and requirements
- Add examples or use cases when beneficial
- Break down complex requests into manageable components
- Specify quality standards and success criteria

OUTPUT REQUIREMENTS:
- Return only the enhanced prompt, no explanations or meta-commentary
- Maintain the user's original intent and tone preference
- Ensure the output is immediately usable for AI interaction
- Keep enhancements focused and avoid unnecessary verbosity
- Structure the prompt for maximum clarity and effectiveness`
          },
          {
            role: 'user',
            content: `Enhance this prompt for ${enhancementTarget}: ${userInput}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1000
      });
      
      return response.choices[0]?.message?.content || userInput;
    } catch (error) {
      console.error('PortkeyAI refinement failed:', error);
      return this.createFallbackRefinement(userInput, enhancementTarget);
    }
  }
  
  private createFallbackRefinement(userInput: string, enhancementTarget: string): string {
    // Template-based fallback refinement
    const templates = {
      'clarity': `Please provide a clear, detailed, and specific version of: ${userInput}`,
      'completeness': `Please enhance this request with all necessary details and context: ${userInput}`,
      'structure': `Please restructure this request for maximum clarity and effectiveness: ${userInput}`,
      'examples': `Please provide this request with relevant examples and use cases: ${userInput}`
    };
    
    return templates[enhancementTarget] || `Please improve this prompt: ${userInput}`;
  }
}
```

### Global Trigger Architecture

#### Multi-Strategy Detection System
```typescript
// lib/services/global-trigger-service.ts
export class AdvancedTextDetector {
  private static detectionStrategies = [
    'chatGptSpecific',
    'focusedElement',
    'recentlyInteracted',
    'contentWithCursor',
    'complexContentEditable',
    'visibleInputs',
    'shadowDomElements'
  ];
  
  static async detectText(): Promise<TextDetectionResult | null> {
    for (const strategy of this.detectionStrategies) {
      try {
        const result = await this.executeStrategy(strategy);
        if (result) {
          console.log(`✅ Strategy "${strategy}" successful:`, result);
          return result;
        }
      } catch (error) {
        console.warn(`⚠️ Strategy "${strategy}" failed:`, error);
      }
    }
    
    console.log('❌ All detection strategies failed');
    return null;
  }
  
  private static async executeStrategy(strategy: string): Promise<TextDetectionResult | null> {
    switch (strategy) {
      case 'chatGptSpecific':
        return this.detectChatGptText();
      case 'focusedElement':
        return this.detectFocusedElement();
      case 'recentlyInteracted':
        return this.detectRecentlyInteracted();
      case 'contentWithCursor':
        return this.detectContentWithCursor();
      case 'complexContentEditable':
        return this.detectComplexContentEditable();
      case 'visibleInputs':
        return this.detectVisibleInputs();
      case 'shadowDomElements':
        return this.detectShadowDomElements();
      default:
        return null;
    }
  }
}
```

#### Text Insertion Architecture
```typescript
// Enhanced text insertion with framework compatibility
export class TextInsertionManager {
  static insertTextIntoElement(element: Element, text: string): boolean {
    // Store direct element reference for reliability
    (window as any).__superprompt_target_element = element;
    
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      // Handle React's _valueTracker
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype, 'value'
      )?.set;
      
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(element, text);
      } else {
        element.value = text;
      }
      
      // Trigger comprehensive events for framework compatibility
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      element.dispatchEvent(new Event('keyup', { bubbles: true }));
      
      // Focus management
      element.focus();
      
      // Verification system
      setTimeout(() => {
        const currentValue = this.getElementValue(element);
        if (currentValue !== text) {
          console.warn('Text insertion verification failed');
        }
      }, 100);
      
      return true;
    }
    
    return false;
  }
  
  private static getElementValue(element: Element): string {
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value;
    } else if (element.hasAttribute('contenteditable')) {
      return element.textContent || '';
    }
    return '';
  }
}
```

## Performance Architecture

### Optimization Strategies

#### Code Splitting and Lazy Loading
```typescript
// Dynamic imports for performance
const DashboardTab = lazy(() => import('../components/ui/dashboard-tab'));
const IntegrationsTab = lazy(() => import('../components/ui/integrations-tab'));
const SettingsTab = lazy(() => import('../components/ui/settings-tab'));

// Suspense wrapper for lazy components
<Suspense fallback={<div className="loading">Loading...</div>}>
  {activeTab === "dashboard" && <DashboardTab />}
  {activeTab === "integrations" && <IntegrationsTab />}
  {activeTab === "settings" && <SettingsTab />}
</Suspense>
```

#### Caching Architecture
```typescript
// Multi-layer caching system
class CacheManager {
  private memoryCache: Map<string, any> = new Map();
  private chromeStorageCache: Map<string, any> = new Map();
  
  async get<T>(key: string): Promise<T | null> {
    // Layer 1: Memory cache
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key);
    }
    
    // Layer 2: Chrome storage cache
    if (this.chromeStorageCache.has(key)) {
      const value = this.chromeStorageCache.get(key);
      this.memoryCache.set(key, value);
      return value;
    }
    
    // Layer 3: Network request
    return null;
  }
  
  async set<T>(key: string, value: T, ttl: number = 300000): Promise<void> {
    // Store in memory cache
    this.memoryCache.set(key, value);
    
    // Store in Chrome storage
    this.chromeStorageCache.set(key, value);
    chrome.storage.local.set({ [key]: value });
    
    // Set TTL
    setTimeout(() => {
      this.memoryCache.delete(key);
      this.chromeStorageCache.delete(key);
    }, ttl);
  }
}
```

#### Memory Management
```typescript
// Resource cleanup and memory management
class ResourceManager {
  private eventListeners: Map<string, () => void> = new Map();
  private timers: Map<string, number> = new Map();
  private subscriptions: Map<string, () => void> = new Map();
  
  addEventListener(element: Element, event: string, handler: EventListener, key: string) {
    element.addEventListener(event, handler);
    this.eventListeners.set(key, () => element.removeEventListener(event, handler));
  }
  
  addTimer(callback: () => void, delay: number, key: string) {
    const timerId = setTimeout(callback, delay);
    this.timers.set(key, timerId);
  }
  
  addSubscription(subscription: () => void, key: string) {
    this.subscriptions.set(key, subscription);
  }
  
  cleanup() {
    // Cleanup event listeners
    this.eventListeners.forEach(cleanup => cleanup());
    this.eventListeners.clear();
    
    // Cleanup timers
    this.timers.forEach(timerId => clearTimeout(timerId));
    this.timers.clear();
    
    // Cleanup subscriptions
    this.subscriptions.forEach(unsubscribe => unsubscribe());
    this.subscriptions.clear();
  }
}
```

## Security Architecture

### Authentication Security

#### Token Management
```typescript
// Secure token storage and management
class TokenManager {
  private static readonly TOKEN_KEY = 'auth_session';
  private static readonly REFRESH_INTERVAL = 60 * 1000; // 1 minute
  
  static async storeToken(session: AuthSession): Promise<void> {
    const encryptedSession = await this.encryptSession(session);
    chrome.storage.local.set({ [this.TOKEN_KEY]: encryptedSession });
  }
  
  static async getToken(): Promise<AuthSession | null> {
    const result = await chrome.storage.local.get([this.TOKEN_KEY]);
    if (result[this.TOKEN_KEY]) {
      return await this.decryptSession(result[this.TOKEN_KEY]);
    }
    return null;
  }
  
  private static async encryptSession(session: AuthSession): Promise<string> {
    // Simple encryption for demo - use proper encryption in production
    return btoa(JSON.stringify(session));
  }
  
  private static async decryptSession(encryptedSession: string): Promise<AuthSession> {
    return JSON.parse(atob(encryptedSession));
  }
}
```

#### Input Validation
```typescript
// Comprehensive input validation
class InputValidator {
  static validateNotification(notification: Partial<NotificationItem>): NotificationItem {
    const schema = z.object({
      title: z.string().min(1).max(200).trim(),
      description: z.string().min(1).max(1000).trim(),
      priority: z.enum(['low', 'medium', 'high', 'critical']),
      category: z.enum(['system', 'security', 'billing', 'feature', 'maintenance']),
      actionUrl: z.string().url().optional(),
      actionLabel: z.string().max(50).optional(),
      metadata: z.record(z.any()).optional()
    });
    
    return schema.parse(notification);
  }
  
  static sanitizeInput(input: string): string {
    return input
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '');
  }
}
```

### Data Protection

#### Privacy Compliance
```typescript
// GDPR and CCPA compliance
class PrivacyManager {
  static async exportUserData(userId: string): Promise<UserDataExport> {
    const user = await supabase.from('users').select('*').eq('id', userId).single();
    const notifications = await supabase.from('notifications').select('*').eq('user_id', userId);
    const usage = await supabase.from('prompt_usage').select('*').eq('user_id', userId);
    
    return {
      user: user.data,
      notifications: notifications.data,
      usage: usage.data,
      exportedAt: new Date().toISOString()
    };
  }
  
  static async deleteUserData(userId: string): Promise<void> {
    // Delete all user data
    await supabase.from('notifications').delete().eq('user_id', userId);
    await supabase.from('prompt_usage').delete().eq('user_id', userId);
    await supabase.from('subscriptions').delete().eq('user_id', userId);
    await supabase.from('users').delete().eq('id', userId);
  }
}
```

## Monitoring and Analytics Architecture

### Performance Monitoring

#### Real-time Metrics
```typescript
// Performance monitoring system
class PerformanceMonitor {
  private metrics: Map<string, number[]> = new Map();
  
  trackMetric(name: string, value: number) {
    if (!this.metrics.has(name)) {
      this.metrics.set(name, []);
    }
    
    const values = this.metrics.get(name)!;
    values.push(value);
    
    // Keep only last 100 values
    if (values.length > 100) {
      values.shift();
    }
  }
  
  getAverageMetric(name: string): number {
    const values = this.metrics.get(name) || [];
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }
  
  getMetrics(): Record<string, { average: number; count: number; latest: number }> {
    const result: Record<string, { average: number; count: number; latest: number }> = {};
    
    this.metrics.forEach((values, name) => {
      result[name] = {
        average: this.getAverageMetric(name),
        count: values.length,
        latest: values[values.length - 1] || 0
      };
    });
    
    return result;
  }
}
```

#### Error Tracking
```typescript
// Comprehensive error tracking
class ErrorTracker {
  private errors: ErrorLog[] = [];
  
  logError(error: Error, context: ErrorContext) {
    const errorLog: ErrorLog = {
      message: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    };
    
    this.errors.push(errorLog);
    
    // Send to monitoring service
    this.sendToMonitoring(errorLog);
  }
  
  private async sendToMonitoring(errorLog: ErrorLog) {
    try {
      await fetch('/api/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorLog)
      });
    } catch (e) {
      console.error('Failed to send error to monitoring:', e);
    }
  }
}
```

## Deployment Architecture

### Build System

#### WXT Configuration
```typescript
// wxt.config.ts - Extension build configuration
export default defineConfig({
  extensionApi: 'chrome',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    // Manifest configuration
  },
  vite: () => ({
    define: {
      // Environment variables
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
            utils: ['zod', 'clsx', 'tailwind-merge']
          }
        }
      }
    }
  })
});
```

#### Production Optimization
```typescript
// Production build optimizations
const productionConfig = {
  minify: true,
  sourcemap: false,
  rollupOptions: {
    output: {
      manualChunks: (id) => {
        if (id.includes('node_modules')) {
          if (id.includes('react')) return 'react';
          if (id.includes('@radix-ui')) return 'radix-ui';
          return 'vendor';
        }
      }
    }
  }
};
```

### Environment Management

#### Multi-Environment Configuration
```typescript
// Environment-specific configurations
const environments = {
  development: {
    supabaseUrl: 'https://dev-project.supabase.co',
    portkeyApiKey: 'dev-key',
    debugMode: true
  },
  staging: {
    supabaseUrl: 'https://staging-project.supabase.co',
    portkeyApiKey: 'staging-key',
    debugMode: false
  },
  production: {
    supabaseUrl: 'https://prod-project.supabase.co',
    portkeyApiKey: 'prod-key',
    debugMode: false
  }
};
```

## Scalability Considerations

### Horizontal Scaling

#### Database Scaling
```sql
-- Database partitioning for notifications
CREATE TABLE notifications_2024_01 PARTITION OF notifications
FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE notifications_2024_02 PARTITION OF notifications
FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Read replicas for read-heavy operations
CREATE SUBSCRIPTION notifications_read_replica
CONNECTION 'host=replica.supabase.co port=5432 dbname=postgres'
PUBLICATION notifications_publication;
```

#### API Rate Limiting
```typescript
// Rate limiting implementation
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  
  isAllowed(key: string, limit: number, window: number): boolean {
    const now = Date.now();
    const requests = this.requests.get(key) || [];
    
    // Remove old requests outside window
    const validRequests = requests.filter(time => now - time < window);
    
    if (validRequests.length >= limit) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(key, validRequests);
    return true;
  }
}
```

### Performance Optimization

#### Lazy Loading Strategy
```typescript
// Component lazy loading
const LazyComponent = lazy(() => import('./HeavyComponent'));

// Route-based code splitting
const routes = [
  {
    path: '/dashboard',
    component: lazy(() => import('./Dashboard'))
  },
  {
    path: '/settings',
    component: lazy(() => import('./Settings'))
  }
];
```

#### Memory Optimization
```typescript
// Memory-efficient data structures
class EfficientNotificationStore {
  private notifications: Map<string, NotificationItem> = new Map();
  private maxSize: number = 1000;
  
  addNotification(notification: NotificationItem) {
    if (this.notifications.size >= this.maxSize) {
      // Remove oldest notification
      const oldestKey = this.notifications.keys().next().value;
      this.notifications.delete(oldestKey);
    }
    
    this.notifications.set(notification.id, notification);
  }
  
  getNotifications(): NotificationItem[] {
    return Array.from(this.notifications.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
```

---

*This comprehensive system architecture documentation provides complete coverage of SuperPrompt's technical architecture, component interactions, and implementation details for developers and technical stakeholders.*
