# Error Handling Flow Diagram

Visual representation of how errors are now handled in the authentication system.

---

## Authentication Flow with Error Handling

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER TRIGGERS ACTION                         │
│                  (e.g., Prompt Refinement)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │  Check Chrome API    │
                  │   (storage.ts)       │
                  └──────────┬───────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                    ▼                 ▼
            ┌──────────────┐   ┌──────────────┐
            │   Available  │   │ Not Available│
            └──────┬───────┘   └──────┬───────┘
                   │                  │
                   │                  ▼
                   │         ┌─────────────────┐
                   │         │ Log Error       │
                   │         │ Show Warning    │
                   │         │ "Chrome storage │
                   │         │  not available" │
                   │         └─────────────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │  Check Authentication│
        │   (auth-manager.ts)  │
        └──────────┬───────────┘
                   │
          ┌────────┴────────┐
          │                 │
          ▼                 ▼
   ┌─────────────┐   ┌──────────────┐
   │Authenticated│   │Not Authenticated│
   └──────┬──────┘   └──────┬──────────┘
          │                 │
          │                 ▼
          │         ┌────────────────────┐
          │         │ Show Notification: │
          │         │ "Please sign in to │
          │         │ use prompt         │
          │         │ refinement"        │
          │         └────────────────────┘
          │                 │
          │                 ▼
          │         ┌────────────────────┐
          │         │ Return original    │
          │         │ text (no changes)  │
          │         └────────────────────┘
          │
          ▼
┌──────────────────────────┐
│ Request Virtual Key      │
│ (portkey-secure-client)  │
└──────────┬───────────────┘
           │
  ┌────────┴────────┐
  │                 │
  ▼                 ▼
┌──────────┐  ┌─────────────┐
│ Success  │  │   Failure   │
└────┬─────┘  └──────┬──────┘
     │               │
     │               ▼
     │      ┌─────────────────────┐
     │      │ Detect Error Type:  │
     │      ├─────────────────────┤
     │      │ • Auth Error?       │
     │      │ • API Error (401)?  │
     │      │ • Network Error?    │
     │      └──────┬──────────────┘
     │             │
     │      ┌──────┴──────┐
     │      │             │
     │      ▼             ▼
     │  ┌────────┐   ┌──────────┐
     │  │Auth Err│   │ API Error│
     │  └───┬────┘   └────┬─────┘
     │      │             │
     │      ▼             ▼
     │  ┌─────────────────────────┐
     │  │ Show Notification:      │
     │  │ "Please sign in" OR     │
     │  │ "API error. Try signing │
     │  │  out and back in"       │
     │  └─────────────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Make API Request         │
│ (Portkey API)            │
└──────────┬───────────────┘
           │
  ┌────────┴────────┐
  │                 │
  ▼                 ▼
┌──────────┐  ┌─────────────┐
│ Success  │  │   Failure   │
└────┬─────┘  └──────┬──────┘
     │               │
     │               ▼
     │      ┌─────────────────────┐
     │      │ Log Detailed Error  │
     │      │ Show Notification   │
     │      │ Return Fallback     │
     │      └─────────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Report Usage             │
│ Return Result            │
└──────────────────────────┘
     │
     ▼
┌──────────────────────────┐
│ Show Success Notification│
│ (if configured)          │
└──────────────────────────┘
```

---

## Error Detection Logic

```
┌─────────────────────────────────────────────────────────────┐
│                      ERROR OCCURS                            │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │ Extract Error Message│
                  └──────────┬───────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
                ▼                         ▼
    ┌───────────────────────┐  ┌──────────────────────┐
    │ Contains:             │  │ Contains:            │
    │ • "Not authenticated" │  │ • "Portkey API"      │
    │ • "please sign in"    │  │ • "Invalid API Key"  │
    │ • "No active session" │  │ • "401"              │
    └───────────┬───────────┘  └──────────┬───────────┘
                │                         │
                ▼                         ▼
    ┌───────────────────────┐  ┌──────────────────────┐
    │ AUTHENTICATION ERROR  │  │    API ERROR         │
    └───────────┬───────────┘  └──────────┬───────────┘
                │                         │
                ▼                         ▼
    ┌───────────────────────┐  ┌──────────────────────┐
    │ Show Notification:    │  │ Show Notification:   │
    │ "Please sign in to    │  │ "API error. Please   │
    │  use prompt           │  │  try signing out     │
    │  refinement"          │  │  and back in."       │
    └───────────┬───────────┘  └──────────┬───────────┘
                │                         │
                ▼                         ▼
    ┌───────────────────────┐  ┌──────────────────────┐
    │ Return:               │  │ Return:              │
    │ • Original text       │  │ • Original text      │
    │ • success: false      │  │ • success: false     │
    │ • error: message      │  │ • error: message     │
    └───────────────────────┘  └──────────────────────┘
```

---

## Notification System

```
┌─────────────────────────────────────────────────────────────┐
│                 ModernTriggerUI.showNotification()           │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │ Create Notification  │
                  │ Element              │
                  └──────────┬───────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
                ▼                         ▼
    ┌───────────────────┐      ┌──────────────────┐
    │   Type: ERROR     │      │  Type: SUCCESS   │
    │   Color: Red      │      │  Color: Green    │
    │   Border: Red     │      │  Border: Green   │
    └───────────┬───────┘      └────────┬─────────┘
                │                       │
                └───────────┬───────────┘
                            │
                            ▼
                 ┌────────────────────┐
                 │ Slide in from right│
                 │ (animation)        │
                 └──────────┬─────────┘
                            │
                            ▼
                 ┌────────────────────┐
                 │ Display for 4 sec  │
                 └──────────┬─────────┘
                            │
                            ▼
                 ┌────────────────────┐
                 │ Slide out to right │
                 │ (animation)        │
                 └──────────┬─────────┘
                            │
                            ▼
                 ┌────────────────────┐
                 │ Remove from DOM    │
                 └────────────────────┘
```

---

## Storage Check Flow

```
┌─────────────────────────────────────────────────────────────┐
│              StorageManager.isAvailable()                    │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │ Check typeof chrome  │
                  └──────────┬───────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                    ▼                 ▼
            ┌──────────────┐   ┌──────────────┐
            │  Defined     │   │  Undefined   │
            └──────┬───────┘   └──────┬───────┘
                   │                  │
                   ▼                  ▼
        ┌──────────────────┐   ┌──────────────┐
        │ Check            │   │ Log Error    │
        │ chrome.storage   │   │ Return false │
        └──────┬───────────┘   └──────────────┘
               │
      ┌────────┴────────┐
      │                 │
      ▼                 ▼
┌──────────┐     ┌──────────────┐
│ Exists   │     │ Not Exists   │
└────┬─────┘     └──────┬───────┘
     │                  │
     ▼                  ▼
┌──────────┐     ┌──────────────┐
│Check     │     │ Log Warning  │
│.local    │     │ Return false │
└────┬─────┘     └──────────────┘
     │
┌────┴─────┐
│          │
▼          ▼
┌────┐  ┌────────┐
│Yes │  │   No   │
└─┬──┘  └───┬────┘
  │         │
  ▼         ▼
┌─────┐  ┌────────┐
│true │  │ false  │
└─────┘  └────────┘
```

---

## Session Validation Flow

```
┌─────────────────────────────────────────────────────────────┐
│           PortkeySecureClient.getVirtualKey()                │
└────────────────────────────┬────────────────────────────────┘
                             │
                             ▼
                  ┌──────────────────────┐
                  │ Check cached key     │
                  └──────────┬───────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
                    ▼                 ▼
            ┌──────────────┐   ┌──────────────┐
            │Valid & Fresh │   │Expired/None  │
            └──────┬───────┘   └──────┬───────┘
                   │                  │
                   ▼                  ▼
            ┌──────────────┐   ┌──────────────────┐
            │Return cached │   │Get session from  │
            │    key       │   │  storage         │
            └──────────────┘   └──────┬───────────┘
                                      │
                             ┌────────┴────────┐
                             │                 │
                             ▼                 ▼
                     ┌──────────────┐   ┌──────────────┐
                     │Session found │   │No session    │
                     └──────┬───────┘   └──────┬───────┘
                            │                  │
                            ▼                  ▼
                  ┌──────────────────┐  ┌──────────────┐
                  │Has access token? │  │Log: No session│
                  └──────┬───────────┘  │Throw error   │
                         │              └──────────────┘
                ┌────────┴────────┐
                │                 │
                ▼                 ▼
        ┌──────────────┐   ┌──────────────┐
        │     Yes      │   │      No      │
        └──────┬───────┘   └──────┬───────┘
               │                  │
               ▼                  ▼
    ┌──────────────────┐   ┌──────────────┐
    │Call Edge Function│   │Log: No token │
    │  get-temp-key    │   │Throw error   │
    └──────┬───────────┘   └──────────────┘
           │
           ▼
    ┌──────────────────┐
    │ Return virtual   │
    │     key          │
    └──────────────────┘
```

---

## Key Improvements

### Before
- ❌ Silent failures
- ❌ Generic error messages
- ❌ No user feedback
- ❌ Difficult to debug

### After
- ✅ Detailed logging at each step
- ✅ Specific error messages
- ✅ Visual user notifications
- ✅ Clear troubleshooting path
- ✅ Comprehensive documentation

---

**Last Updated:** November 22, 2025  
**Version:** 1.0.0





