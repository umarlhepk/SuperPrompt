# PROMPT FOR CURSOR
# Use this prompt in Cursor to implement Stripe webhook notifications

You are an expert developer. My `send-notification` Edge Function is already deployed and working at `POST /functions/v1/send-notification`. It handles both in-app and email delivery.

I need you to update the `stripe-webhook` Edge Function to trigger notifications for key billing events.

## Context
- **Edge Function**: `supabase/functions/stripe-webhook/index.ts`
- **Notification Router**: `supabase/functions/send-notification/index.ts` (Reference this for payload structure)
- **Supabase Project ID**: `viewbqiflcsrjltctnpa`

## Requirement
Modify `stripe-webhook` to call the `send-notification` function when these events occur:

1.  `customer.subscription.updated` -> If status changes (e.g. `active`), trigger `subscription_upgraded`.
2.  `invoice.payment_failed` -> Trigger `payment_failed` (Critical).
3.  `customer.subscription.deleted` -> Trigger `subscription_canceled`.
4.  `invoice.payment_succeeded` -> Trigger `subscription_renewed` (Low priority).

## Implementation Details
- Use `fetch` to call `POST http://localhost:54321/functions/v1/send-notification` (or the production URL).
- Pass the `service_role` key in headers if needed, or rely on internal network.
- Construct the payload carefully according to `Delivery Matrix` logic (which is already in send-notification, just pass correct `templateId`).

## Payload Example
```json
{
  "userId": "user_123",
  "userEmail": "customer@example.com",
  "templateId": "subscription_upgraded",
  "title": "Subscription Updated",
  "description": "You are now on the Pro plan.",
  "metadata": { "stripe_event": "..." }
}
```

Please update the code now.
