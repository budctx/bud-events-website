# BU'D — current approved specification v2.0

Effective 2026-12-10 (Asia/Riyadh). Owner decisions D01–D30 are canonical in [Notion Active Specification v2.0](https://app.notion.com/p/432b475e25f1814d8379eb3ec08d45b5). This repository summary does not replace that page or prove production acceptance.

Authority: latest explicit owner decision for the affected scope → Active Specification v2.0 → earlier detailed requirements that do not conflict → implementation and verification evidence. Preserve historical records. Conflicting earlier instructions are **SUPERSEDED**, with replacements recorded in [the register](BUD_SUPERSEDED_DECISIONS.md). The complete prior version is [archived](archive/strategic-realignment-20261210/BUD_CURRENT_APPROVED_SPEC.pre-v2.md).

## Decision matrix

| ID | Approved rule and execution boundary |
| --- | --- |
| D01 | Events are the core product, designs the second creative service, bots belong to BU’D and are developed by a developer within BU’D (latest owner clarification, 2026-12-10). |
| D02 | Discord-first; use elsewhere may remain possible without major extra investment or a new target market. |
| D03 | Experience, design and interaction quality lead; quantity and price competition do not override quality. |
| D04 | Independent creative project; enjoyment and quality first, revenue secondary. |
| D05 | Improve existing events and create valuable independent events using shared and product-specific engines. No speculative rebuild. |
| D06 | Full public events are paid; miniature pre-purchase previews are free. No independent free event product. |
| D07 | Customization depends on each product's nature; this does not authorize a visual exception to D15. |
| D08 | Host-only: host controls, participants watch/interact outside the platform. No participant registration or Multiplayer. |
| D09 | Public BU’D concepts and paid exclusive commissions by scope/capacity; no new custom-event store is required now. |
| D10 | Default 20 SAR per run, adjustable by approved product value; exclusive work priced separately. No new pricing model or live price change in this batch. |
| D11 | Individual purchase keys only: one key for one run. No bundles, subscriptions or permanent licences. Existing administrative multi-use grants are not purchased bundles. |
| D12 | Key lifetime is automatically three calendar months from issue, with no owner-entered expiry. No retroactive financial change. Preserve current distinction between redeem-code expiry and non-expiring purchased credits; do not change purchased-credit terms without a new explicit decision. |
| D13 | Keep Whop; no payment-provider or payment-configuration change. |
| D14 | Maximum four hours from event start; resume within remaining time without another debit. |
| D15 | Unified visual identity across events; ideas/gameplay differ. Preserve current identity, Readex Pro, colors and approved components. |
| D16 | Events Desktop-first, with mobile support where practical; other site areas responsive. |
| D17 | Fit-viewport where practical; internal scrolling when needed, without clipping, reduced readability or accessibility loss. |
| D18 | Arabic-only, RTL, Light-only. No English-facing product UI or Dark Mode; preserve compatibility for old URLs. |
| D19 | Game progress stays only in the host browser, without cloud sync or server restoration. Authorization, keys and credits remain authoritative on the server. |
| D20 | Discord OAuth for login only; no server permissions or extra integrations. |
| D21 | Balance quality and cost; verify commercial-use eligibility of free services. No new financial commitment without approval. |
| D22 | Research before building: ready-made licensed, compatible, safe solutions in a central component system; custom work when needed. Code-first, no mandatory Figma return. |
| D23 | Concise, useful owner panel: automate routine work and surface intervention needs while retaining essential administration, audit and security. Health must reflect evidence, never default success. |
| D24 | Personal direct Discord support, without an internal ticket system or support assistant. |
| D25 | Bots are BU’D products, developed by a developer within BU’D; do not label them partner bots or infer external referral/payment/support arrangements. No bot sale, pricing or new commerce implementation is authorized by this ownership clarification. |
| D26 | Organic reach through quality and recommendations; no fixed campaign or marketing budget. |
| D27 | Observe quality, ratings, usage, sales, revenue and costs without mandatory numerical targets. Distinguish actual costs/revenue and confirmed deliveries from incomplete orders. |
| D28 | Flexible discounts, codes and grants; no permanent or seasonal promotion obligation. |
| D29 | Hybrid new-work methodology: proportionate small improvements; research/design/implementation/testing/approval for new products and material changes. Keep Execution Queue and CI/deployment evidence. Preserve S00–S14 history and its states without asserting gate passage or closure. |
| D30 | Direct owner oversight: read-only research/proposals allowed; every technical, creative or administrative execution scope needs prior explicit approval. A scoped package approval covers that package only. Final owner approval remains required before merge/production publication. No automatic payment or deletion authority. |

## Authorized execution and acceptance

The owner's 2026-12-10 handoff authorizes **P0-A** reference/instruction alignment, **P1-B** BU’D bot catalogue alignment, **P1-C** truthful health, and audits **T1** UX/responsiveness, **T2** commerce/runtime/security, **T3** cost/hosting/operations, on an isolated branch. It does not authorize changes outside these packages, production publication, main merge, live purchases/key consumption, purchased-credit expiry changes, payment settings, partner invention or historical deletion.

- P0-A: active entry instructions agree with D01–D30; earlier evidence retained and clearly marked; no runtime change from documentation work.
- P1-B (owner-corrected): preserve `/bots` and BU’D bot ownership; remove partner/referral wording. Use only approved actual listings or «لا توجد بوتات معروضة حاليًا». No invented products/launch dates or new store/CMS/payment flow.
- P1-C: trace health source; show observed valid status or unknown/unverifiable, never hardcoded success. No new paid monitoring or change to administrative actions/confirmations.
- T1: public production read/navigation and isolated private fixtures; 1440×900, 1366×768, 390×844, 375×667, 360×800, plus short height as needed; Home/Events/Designs/Bots/Policies/account/owner, RTL, viewport safety, focus/Escape/reduced motion and console.
- T2: isolated fixtures only for idempotent/concurrent debit, four-hour boundaries/resume, storage failure/deletion, local-only progress, payment/delivery failures, redeem calendar-month expiry, promo/price and owner/OAuth permissions. No actual transaction or live key use.
- T3: read-only hosting/billing/commercial eligibility, cost versus revenue, Queue/CI/branch/backup evidence. Unknown information remains unknown; no subscriptions, analytics system, admin settings, deletion or production restore.

Run the checks in [AGENTS.md](../AGENTS.md) and inspect CI on the exact SHA, including owner-database-concurrency. Keep local/fixture/Preview/production evidence separate. Report PASS/FAIL/NOT RUN/BLOCKED, before/after evidence, D01–D30 disposition, genuine independent review where available, and remaining gaps. Batch Notion updates. No historical Stage closes through this handoff, automation or CI.
