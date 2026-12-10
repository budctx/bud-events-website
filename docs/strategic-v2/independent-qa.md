# A08 independent review — Strategic Realignment v2.0

> **SUPERSEDED BOT OWNERSHIP — owner correction, 2026-12-10:** bots belong to BU’D and are developed by a developer within BU’D. Earlier partner/referral wording and its screenshots below record the previous candidate, not current requirements. See [the correction record](bot-ownership-correction/README.md). Other verified results retain their original SHA and scope.

Reviewer: `/root/independent_qa`, a separate agent that did not implement the runtime or governance changes. This is independent agent review, not external human review, organizational certification, or proof of machine-enforced Expert OS operation.

Review basis: owner-authorized P0-A/P1-B/P1-C and T1–T3; [Active Specification v2.0](https://app.notion.com/p/432b475e25f1814d8379eb3ec08d45b5), D01–D30; baseline `805d0c6ff08e3c32292e7be9d5137c55540924cd`. Date: 2026-12-10.

## Verdict

**Source review PASS; release acceptance pending evidence and final owner approval.** The reviewed source changes fit the approved packages. This review does not mark unexecuted browser tests, candidate CI, live financial fulfillment, billing or provider settings as passed. No main merge or production publication is approved by this report.

## Why and evidence

| Area | Finding | Status |
| --- | --- | --- |
| P0-A / D18/D29/D30 | The seven entry documents link the active v2.0 reference, use Arabic/RTL/Light-only and Code-first, adopt proportionate hybrid new-work governance and require prior scope authorization plus final owner approval before merge/publication. Old autonomous-publication grants are explicitly superseded. | VERIFIED source review |
| Historical preservation | All seven pre-v2 archive copies preserve the original baseline content byte-for-byte after an archive notice; original SHA-256 values match the manifest. Historical states and financial records were not changed. | VERIFIED local comparison |
| P1-B / D01/D25 | `src/BotCatalog.tsx` removes eight fictional BU'D launch listings and presents «لا توجد بوتات معروضة حاليًا». It identifies the independent partner role, direct referral and partner support/operation without inventing any partner name, URL, purchase action, store or CMS. `src/Platform.tsx` removes the bot coming-soon navigation promise. | VERIFIED source review |
| P1-B access | The empty catalogue is a named semantic section with an accessible heading; its decorative icon is hidden from assistive technology. `/bots` rendering path remains. No unnecessary empty-state dialog or dead button remains. Viewport/focus behavior requires browser evidence separately. | VERIFIED source; browser evidence separate |
| P1-C / D23 | Overview no longer hardcodes `ok`; it accepts only explicit `ok`/`failed` from `data.health.database`, otherwise unknown. Existing `bud_live_operations_health()` contains queue/worker data but no database status, so current overview is correctly unknown. | VERIFIED source and SQL trace |
| Health detail | Existing `bud_owner_view('health')` returns database `ok` only after a successful protected database RPC. Detail accepts only known success/failure states and explains that a request result is not continuous monitoring or proof of other providers. `OwnerPanel` clears previous data on refresh and renders errors without stale healthy service badges. | VERIFIED source and SQL trace |
| Protected behavior | No SQL migrations, payment settings, credit expiry, owner administrative commands/confirmations, credentials, provider permissions or CI workflows were changed by the reviewed runtime scope. | VERIFIED diff review |
| Tests | Obsolete assertions about eight fictitious bots were replaced with empty-state/no-sale checks. Overview fixtures exercise absent/ok/failed/unknown/unexpected statuses; a failed-refresh test checks stale-success removal. Existing event and owner regression suites remain. | VERIFIED test-source review; execution results separate |

## Independent checks performed

- `npm run typecheck`: PASS, exit 0 (local; `/tmp/bud-a08-typecheck.log`).
- `node scripts/check-operational-guardrails.mjs`: PASS, exit 0. The script itself limits this to configuration invariants, not a security audit or restore test.
- Independent browser checks: five overview-state cases PASS; corrected failed-refresh case PASS after retained test-selector failure, as detailed below.
- Archive comparison: each of seven `*.pre-v2.md` files ends with the exact original baseline bytes, and each original digest appears in the archive manifest.
- `git diff --check`: initial README trailing-space finding corrected by the documentation executor; independent rerun PASS, exit 0.
- Three dependent documents (operations runbook, policy drafts, stage reconciliation) have narrow supersession notices; their complete original bodies independently compare byte-for-byte to baseline.

## Required fixes identified

1. New failed-health-refresh test initially used the nonexistent button name `تحديث البيانات`; corrected to actual `تحديث` and independently confirmed.
2. Independent focused browser run: 5 overview-state cases PASS; failed-refresh case correctly removed service badges but its final scoped toast locator failed because notices use the central portal. The primary executor corrected only the selector. Independent focused rerun of that exact case: **1 passed, exit 0 (4.3s)**. Initial failure evidence retained at `/tmp/bud-a08-browser.log` and `/tmp/bud-a08-results`; corrected evidence at `/tmp/bud-a08-health-fixed.log` and `/tmp/bud-a08-health-fixed-results`. Thus all six health regression cases have current independent passing evidence, while the original failed attempt is retained.
3. README line 3 trailing whitespace: corrected by the governance executor; independent `git diff --check` rerun PASS.

All identified test/document hygiene findings are resolved and independently checked; none required runtime changes or weaker acceptance criteria. Candidate CI and final owner approval remain separate gates.

## Sampled visual review

The reviewer directly opened before/after desktop bot-gallery screenshots (1440×900), the candidate mobile bot-gallery screenshot (375×667) and candidate mobile owner overview (390×844). Content wrapping and controls were readable without observed overlap. Mobile screenshots contain vertical scrolling; T1 correctly distinguishes this from horizontal clipping and makes no universal zero-scroll claim. Fixture account/counters are not production data.

## Remaining risks and limits

The public production and isolated fixture environments must remain distinct. Passing a mock or source review never establishes live payment success, commercial hosting eligibility, real backup recovery, full operational monitoring or main-branch enforcement. Existing open operations and policy gaps require their own evidence and approved scope; they must not be silently resolved by this batch. Mobile screenshots/geometry, full regression results, exact candidate SHA and GitHub `verify` plus `owner-database-concurrency` results remain required in the final handoff.

Confidence: high for the narrow source/diff and historical-preservation findings; no independent empirical confidence is assigned to checks not performed by this reviewer. The final primary report must identify actual executable checks and blocked evidence honestly.
