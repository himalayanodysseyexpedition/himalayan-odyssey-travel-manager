# Himalayan Odyssey — isolated automation staging setup

Status: deployment template only; no running server or live CRM integration is implied.

## Preserve production
Do not change the current WhatsApp button, wa.me URLs, enquiry redirect, templates, account, or messaging integration. Do not pair OpenClaw with WhatsApp or add any WhatsApp sending node. No guest messages, booking changes, or payments are automated by this setup. Keep the current website and Supabase lead creation unchanged.

## Prerequisites
A persistent Linux host with Docker Engine and Compose, administrator access, sufficient resources, and a budget approved by the owner. Do not deploy this Compose file into Cloudflare Pages or a static/serverless web build.

## n8n
1. On the host, clone this branch and enter automation/.
2. Copy .env.example to .env and chmod 600 .env. Select a reviewed stable release tag from https://github.com/n8n-io/n8n/releases and set N8N_VERSION. Set N8N_ENCRYPTION_KEY to a unique random value (openssl rand -hex 32). Keep a private backup of the encryption key and named volume.
3. Run docker compose config --quiet, docker compose pull, then docker compose up -d.
4. Use an SSH tunnel from a trusted device: ssh -L 5678:127.0.0.1:5678 USER@HOST. Open http://localhost:5678 and create the owner account. Do not expose the editor directly to the public internet.
5. Verify docker compose ps and curl --fail http://127.0.0.1:5678/healthz. Review logs and run a synthetic manual workflow before any live data.

## OpenClaw
Use the official documented Docker gateway installation separately: https://docs.openclaw.ai/install/docker. Review the upstream release, configuration, and installer before running it. Bind administrative access privately, require authentication, isolate its workspace, disable unnecessary tools and channels, and do not connect WhatsApp. Do not grant host shell or broad Supabase permissions to the agent. Configure a model provider only with owner-approved usage limits and credentials stored outside Git. Verify the gateway from the host before integration.

## CRM integration acceptance gates
- Inspect existing Calling Desk schema and access policies first. Prefer read-only scoped views or a narrowly scoped authenticated API, with synthetic data for initial tests.
- Stage internal lead summaries, duplicate checks, grouping by flexible dates/pickup, follow-up reminders, and draft quotations. No automatic outbound messages or writes until explicitly enabled and validated.
- Never commit guest data, service-role keys, model keys, or tokens. Minimize personal data sent to AI providers.
- Verify existing enquiry submission and WhatsApp redirect against production baseline before enabling any integration.
- Stop the separate n8n stack using docker compose down if needed; do not delete its volume. Production should remain independent.
