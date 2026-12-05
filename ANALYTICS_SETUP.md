# Google Analytics 4 measurement and AI discovery baseline

GA4 is configured for the production website through `analytics-config.json`. The website and CRM must continue working when analytics is unavailable. The measurement script is not a booking confirmation system.

## Verification and interpretation

Use GA4 Realtime and the event reports to verify page views and enquiry events. Test events must not contain real customer personal information. A WhatsApp or phone click is a contact intent, not a confirmed enquiry or booking. `generate_lead` is a successful enquiry event, not a paid booking. Check the actual CRM or booking records separately.

## AI referral measurement (free)

In GA4 Traffic acquisition, use Session source / medium, Sessions and Key events. Match recognizable assistant sources such as chatgpt.com and Perplexity; inspect Landing page in a separate breakdown. Compare complete, equal periods and retain the original source labels. Referrers and UTM tags can be incomplete or misclassified. Google AI Overview and AI Mode traffic is not separately identified by this method; Search Console conversational wording is not proof of AI usage. Referrals are not citation counts.

Baseline from connected Windsor GA4, 5 Nov–2 Dec 2026: 321 sessions in the source/medium breakdown; 68 ChatGPT-labelled and 1 Perplexity-labelled sessions, 14 key events across those rows. This is a historical analytics observation, not a claim about current rankings, independent citations or bookings. Do not add test traffic to the baseline or claim incremental causal impact.

## Events and privacy

The website tracks WhatsApp contact intent, phone contact intent, successful enquiry events and supported guide/package interactions. Event payloads intentionally exclude guest names and phone numbers. Keep privacy and consent settings under review; avoid sending raw form values or URLs containing personal information. Do not purchase analytics or AI visibility services without approval.
