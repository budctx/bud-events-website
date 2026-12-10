# BU’D — Discord-first events and creative services

**Production:** https://budteam.net

**Active decisions and acceptance:** [Notion — Active Specification v2.0](https://app.notion.com/p/432b475e25f1814d8379eb3ec08d45b5), approved D01–D30 on 2026-12-10.

Events are BU’D's core product; designs are its second creative service. The owner clarified on 2026-12-10 that bots belong to BU’D and are developed by a developer within BU’D. They are not external partner products/referrals. Where no approved actual bot listings exist, show an honest empty state without invented products or launch promises.

## Current product basis

- Arabic-only, RTL, Light-only, Readex Pro and the approved Retro Modern/Arcade identity. Code-first with shared components; preserve legacy links.
- Full public events are paid, with free miniature previews. Existing event products include **سؤال وشرط** and **ميني قيمز**. Events are Desktop-first; the rest of the site is responsive. Fit-viewport must preserve content, scrolling and accessibility.
- Host-only, controlled by the signed-in Discord host. **No Discord bot, participant registration/tracking**, participant accounts or Multiplayer.
- Discord OAuth is login-only. Whop is the commerce provider. Current source contains production auth, checkout, owner and redeem components; a configured integration or deployment does not prove a successful payment or delivery.
- Server-side permissions, balance and one idempotent debit per new paid start; maximum session four hours, resuming without another debit within the remaining time. Game progress stays only in the host browser; no server restoration or private winner/prize upload.
- Individual purchase keys; default 20 SAR, subject to approved product value. Redeem keys expire automatically three calendar months after issue. Existing purchased-credit terms and payment settings remain unchanged; D12 does not authorize expiring purchased credits.
- Direct support through Discord, organic growth, and quality/usage/sales/revenue/cost observation without mandatory numerical targets.

## Development and release

Read [AGENTS.md](AGENTS.md) and the [repository specification](docs/BUD_CURRENT_APPROVED_SPEC.md) first. Every execution scope needs prior explicit owner approval. Approved small fixes use proportionate verification; new products/material changes pass research, design, implementation, testing and approval. Work on an isolated branch and reviewable PR. **Final owner approval is required before merging to `main` or production publication.** Previous autonomous or tested-publication permissions are SUPERSEDED.

```sh
npm ci
npm run typecheck:server
npm run build
node scripts/check-operational-guardrails.mjs
npm test
```

Build before the browser suites. Browser tests require Playwright Chromium (`npx playwright install chromium`). Check both **Website checks / verify** and **owner-database-concurrency** on the exact candidate SHA; preserve CI and branch safeguards. Record interactive desktop/mobile checks, risk-appropriate regressions, before/after evidence and PASS/FAIL/NOT RUN/BLOCKED results. Mocks, CI or Vercel READY never establish live commerce acceptance. No real purchases or actual key consumption in this batch.

## Project records

| Record | Purpose |
| --- | --- |
| [Current specification](docs/BUD_CURRENT_APPROVED_SPEC.md) | D01–D30 repository summary and unresolved boundaries |
| [Source of truth](docs/BUD_SOURCE_OF_TRUTH.md) | Authority, provenance and evidence rules |
| [Governance automation](docs/BUD_GOVERNANCE_AUTOMATION.md) | CI/evidence reporting and approval boundaries |
| [Continuation handoff](docs/NEXT_CHAT_HANDOFF.md) | Current authorized batch and next-session checks |
| [Superseded decisions](docs/BUD_SUPERSEDED_DECISIONS.md) | Replacements without loss of earlier evidence |
| [Pre-v2 entry-document archive](docs/archive/strategic-realignment-20261210/README.md) | Complete preserved earlier text and original hashes |
| [Third-party notices](THIRD_PARTY_NOTICES.md), [licenses](licenses/) | Existing component provenance |

The Execution Queue remains the work tracker. Stage 00/S00–S14 and their gates remain historical records with their prior states; this change does not close or rewrite them. Older platform, operations, launch and implementation documents supply only non-conflicting technical detail and dated evidence. Historic statements about disabled commerce, bilingual UI, autonomous releases or mandatory stage execution are not active instructions.

Protect secrets, RLS, financial and audit records, infrastructure and rollback references. Do not change payment configuration, purchased-credit terms, subscriptions, provider resources or repository rules in the current batch. Batch verified Notion updates; do not claim an evidence integration is active without a successful run and readback.
