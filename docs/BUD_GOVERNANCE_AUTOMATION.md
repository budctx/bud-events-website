# BU'D — governance and evidence automation

Effective 2026-12-10 under [Active Specification v2.0](https://app.notion.com/p/432b475e25f1814d8379eb3ec08d45b5), D29/D30. Production: https://budteam.net. [Prior complete text](archive/strategic-realignment-20261210/BUD_GOVERNANCE_AUTOMATION.pre-v2.md) is historical, SUPERSEDED where it conflicts.

## Approval workflow

1. Analyze and define the change scope; research/proposals may be read-only.
2. Obtain explicit owner approval for that scope. A package approval covers ordinary implementation within that package, without repeated routine approvals.
3. Implement on an isolated branch, test proportionately, and obtain actual independent review where available.
4. Present the exact candidate, evidence, failures and remaining gaps. **Obtain final owner approval before merging to main or production publication.** A main merge triggers the connected production deployment; neither CI nor an older publication grant authorizes that action.
5. Batch verified documentation in Notion. Preserve the Execution Queue; do not duplicate existing work or mark it complete without acceptance evidence.

Small fixes use a light process. New products/material changes require research, design, implementation, testing and approval. Stage 00/S00–S14 and their records/statuses are historical references: do not delete, auto-close, reopen or claim passage through them as a consequence of this methodology update. Security, rights, review and regression obligations remain.

## Existing automation: evidence only

| Source | Existing behavior and boundary |
| --- | --- |
| `.github/workflows/ci.yml` | Website checks: verify plus owner-database-concurrency. Inspect actual conclusions on the candidate SHA. No weakening, bypass or inference of live payment acceptance. |
| `.github/workflows/notion-evidence.yml`, `scripts/sync-notion-ci.mjs` | Trusted completed push-to-main CI history, idempotent historical evidence. Configuration is required; missing credentials mean no write. No Stage, detailed test, gate or owner-approval mutations. |
| `.github/workflows/notion-release-evidence.yml`, `scripts/sync-release-evidence.mjs` | Trusted-default-branch CI/Vercel evidence reconciliation on supported triggers; never run PR code with evidence secrets. It does not mutate Stage/Gate/Test/Approval records, payments or user records. |

Source configuration is not proof that evidence publishing runs successfully. Verify a real run and matching destination readback before claiming synchronization. This batch does not activate/rotate credentials, change schedules or provider settings. Never log secrets, copy them into expert context or put them in client code, screenshots or documentation.

## Required verification and release gate

Run `npm ci`, `npm run typecheck:server`, `npm run build`, `node scripts/check-operational-guardrails.mjs`, and `npm test`. Inspect **Website checks / verify** and **owner-database-concurrency** on the exact candidate SHA. Add the approved interactive desktop/mobile audits and risk-appropriate regressions, and separate local/fixture/Preview/production evidence. Record PASS/FAIL/NOT RUN/BLOCKED honestly; CI success, frontend READY and fixtures are not financial fulfillment or complete production acceptance.

Keep branch protection and CI safeguards. Previous `protected=false`, empty ruleset or 403 observations are historical, not current verified settings. T3 may inspect current configuration read-only; it does not authorize adding/changing rules, attempting a production merge as a test, or destructive cleanup. Any protection gap requires a separately approved administrative action.

Current authorized packages are P0-A/P1-B/P1-C and T1–T3 only. No real purchases, actual key consumption, purchased-credit expiry changes, payment configuration, live grants, production restore, new paid monitoring or historical deletion. Unknown billing/commercial eligibility remains a reported gap; no upgrade or migration is implied.
