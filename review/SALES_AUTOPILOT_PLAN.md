# Himalayan AI Sales Autopilot — stage 1

Owner-only read-only planning preview in Calling Desk. Uses existing authenticated lead sync, existing fixedPlan eligibility and recorded confirmed quote ledger. Dates are alternative opportunities, not simultaneous bookings. Parties are not split; estimates require nonzero cab and stay costs. No real message, payment, booking, database migration, or API credential is introduced.

## Activation gates for autonomous stage
- Server-side consent and opt-out registry; official WhatsApp Business sender, approved templates, signed inbound webhooks, rate limits, idempotent outbox, pause switch and audit logs.
- Server-side AI conversation history, constrained tools, approved price/itinerary catalogue, explicit date/sharing consent, escalation and prompt-injection protection. Never expose keys in client.
- Transactional seat holds, expiry, supplier availability, verified rates and margin floor; no booking on inquiry or agreement alone. Payment gateway webhook signature, amount/currency/order checks and idempotency; atomic booking conversion in staging before production.
- Real-time dashboard from verified data, channel cost controls and metrics. Staging synthetic end-to-end tests, RLS isolation, backup/rollback, explicit production integration authorization.

## Verification
Synthetic calculation checks only; no live guest records, browser sessions, message delivery or payments tested. Rollback: revert this feature commit; no schema changes.
