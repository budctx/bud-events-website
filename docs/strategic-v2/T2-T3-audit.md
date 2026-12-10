# Strategic Realignment v2.0 — T2/T3 audit

Audited 2026-12-10 (Asia/Riyadh), baseline `805d0c6ff08e3c32292e7be9d5137c55540924cd`, isolated branch `work/strategic-realignment-v2`. Scope: [Active Specification v2.0](https://app.notion.com/p/432b475e25f1814d8379eb3ec08d45b5), T2/T3. This is a real separate agent's audit execution for A04/A05/A07, not the final independent A08 acceptance review. No production writes, purchases, key consumption, grants, migration, setting change, credential reads or secret rotation occurred.

## T2 — isolated verification

| Requirement | Status and actual evidence | Limit |
| --- | --- | --- |
| One debit/replay/lost response; tenant boundaries | PASS (fixture): `tests/live-commerce-integration.test.ts` subtests exercise durable checkout, SQL crash before/after commit, repeated credit, lost host-start response, same start/replay and resume without additional debit; `tests/mini-games-sql.test.ts` verifies shared wallet, one debit, mismatched idempotency rejection, one active event, and anonymous/authenticated RPC denial. | Local transport with real PGlite SQL, not production provider/real separate-connection concurrency proof. |
| Four-hour period, before/after expiry | PASS (fixture): Q&C integration resumes before and after 4h; `tests/browser-event.test.ts` and `tests/mini-games-session.test.ts` reject mutation at the exact expiry timestamp. Temporary extended Mini Games SQL fixture verified expiry interval 14400 seconds, content access at 3h59m without debit, and `BUD_EVENT_CLOSED` at 4h+1s with unchanged balance. | SQL wall-clock check at exact equality is source-supported (`<= clock_timestamp()`), not a controlled-clock equality execution. |
| Browser-only state; no restoration of removed progress | PASS (fixture): `tests/browser-event-sql.test.ts` verifies adopted legacy state no longer returned; `tests/host.test.ts` rejects injected gameplay/private fields and confirms empty winners/prizes in server start. `src/browser-event.ts` and `src/mini-games/session.ts` persist account-scoped records locally. | Mini Games parity now executed separately in `tests/browser/mini-games-storage.spec.ts`: deleted progress warns explicitly and causes no API recovery request; no private winner/prize uploads on failed save. Existing Q&C browser results are reported by the main T1 run. |
| Storage unavailable/removed | PASS (unit) for malformed/absent records; VERIFIED SOURCE for storage-error catches in read/save functions. Existing browser cases stop before paying if storage blocked, and do not fetch server state on deleted local progress. | PASS (Mini Games browser fixture): new suite executes storage unavailability before any paid start/content request; deletion causes explicit loss without API calls; failed save retains in-memory interaction, warns, and uploads no winner/prize data. No production key consumed. |
| Payment/fulfilment failures | PASS (fixture): signed provider response binding, queue crash/retry, lost SQL acknowledgements, refunds/conflicting payment and unconfirmed receipt paths in `tests/live-commerce-integration.test.ts`, `tests/live-payment-queue.test.ts`, `tests/checkout.test.ts`, `tests/live-commerce-sql.test.ts`. | No real charge or live Whop receipt audit. |
| Redeem three calendar months | PASS (SQL fixture): `tests/owner-sql.test.ts` executes `20261101082718_fixed_key_lifetime.sql`, ignores caller expiry, compares stored expiry with UTC calendar interval and checks 2026-11-30 + 3 months = 2027-02-28. Ledger rollback/cap protection verified. | Purchased credits remain unchanged; D12 ambiguity deliberately not resolved. |
| Promo/quote | PASS (fixture): `tests/whop-promos.test.ts` verifies scope, inactive/exhausted/expired/restricted promo denial, exact arithmetic, idempotency and default campaign quote 20→18 SAR. | Current live product quote not obtained by this agent; fixture numbers are not current live provider evidence. |
| Owner/non-owner, valid/revoked session | PASS (fixture): `tests/owner-api.test.ts` denies anonymous, wrong origin, non-owner and ownership injection. Valid owner commands and receipt lookups work after 5 minutes/access-token refresh; expired/revoked sessions fail. `tests/auth.test.ts` covers encrypted state/PKCE, trusted identity, refresh, logout and sanitized failure. | Queue ID 5's old suspected defect is not reproduced. No new auth change justified. Live owner/non-owner acceptance remains separate. |
| Discord scopes | VERIFIED SOURCE: `server/auth.ts` signin sets provider Discord, fixed redirect and PKCE; it does not request bot/guild scopes. | Actual Supabase Discord provider defaults/config and consent screen were not accessed: NOT RUN; no claim of live scope acceptance. |

### Commands executed

All commands used local fixtures and mock transports only. Exit status 0 for both test commands:

```sh
node --test tests/browser-event.test.ts tests/mini-games-session.test.ts tests/owner-sql.test.ts tests/host-sql.test.ts tests/mini-games-sql.test.ts tests/auth.test.ts tests/whop-promos.test.ts tests/live-commerce-integration.test.ts tests/commerce-integration.test.ts tests/checkout.test.ts tests/host.test.ts
# 59 tests, 59 pass, 0 fail; /tmp/bud-t2-tests.log
node --test tests/browser-event-sql.test.ts tests/owner-api.test.ts tests/live-commerce-sql.test.ts tests/live-payment-queue.test.ts tests/database-backup.test.ts
# 19 tests, 19 pass, 0 fail; /tmp/bud-t2-extra.log
node --test /tmp/bud-mini-boundary.test.ts
# 1 extended isolated SQL test, 1 pass, 0 fail
```

The temporary boundary fixture copies `tests/mini-games-sql.test.ts` with imports resolved to this checkout, adds assertions after initial content access, updates ONLY its in-memory `bud_platform.live_events.started_at` to 3h59m/4h+1s, checks content and unchanged credit, then restores the fixture timestamp before its existing assertions. It does not contact Supabase. This is supplemental audit evidence, not a committed regression test or candidate-CI claim.

### Mini Games browser parity follow-up

Added `tests/browser/mini-games-storage.spec.ts` to the explicit `npm test` list. All `/api/**` requests are intercepted by isolated fixtures. Executed:

```sh
BUD_BROWSER_EXECUTABLE=/tmp/chromium npx playwright test tests/browser/mini-games-storage.spec.ts --workers=1 --output=/tmp/bud-mini-storage-results-final
# 3 tests, 3 passed, exit 0 (11.2s)
```

Initial run was 2 passed / 1 failed because the test guessed close-button accessible name `إغلاق الفائزين`; actual component uses `إغلاق`. Corrected only the test selector and reran all three successfully. First failure evidence retained at `/tmp/bud-mini-storage-results`; no application defect was inferred from the locator error.

## T3 — actual read-only platform evidence

| Check | Result | Evidence / implication |
| --- | --- | --- |
| Production baseline | VERIFIED: deployment `dpl_EvuMxAAYL6gonHB5tQdJyK5YNJhk`, target production, READY, `githubCommitRef=main`, SHA `805d0c6ff08e3c32292e7be9d5137c55540924cd` | Vercel `list_deployments` for project `prj_yYO1QeZoU8LSs6B56KcrVplxYa0u`; `get_project` reports `budteam.net` among domains. READY is not payment or launch acceptance. |
| Current baseline CI | PASS: Website checks run 47760645077, verify + owner-database-concurrency both success | [Run](https://github.com/budctx/bud-events-website/actions/runs/47760645077). Candidate branch CI must be verified independently at final SHA. |
| Main protection | FAIL / known open governance gap: `protected=false`, protection enabled=false, no required contexts; repository rulesets returns `[]` | GitHub GET `/repos/budctx/bud-events-website/branches/main` and `/rulesets`. No admin changes made under audit-only scope. Passing CI does not enforce review. |
| Vercel subscription | BLOCKED: team metadata lacks plan even from `get_team`; project metadata also omits plan | Team `team_NMhh6HF2W1chpKCzE1qldNGx`; cannot infer Hobby/Pro from team name or empty billing data. Requires actual billing page/subscription evidence. |
| Vercel charges | BLOCKED: `list_billing_charges`, interval 2026-12-01T00:00:00Z to 2026-12-11T00:00:00Z, returned 404 `costs_not_found` | Not evidence of zero spend. No expense total reported. |
| Commercial hosting suitability | CONDITIONAL / not verified for this account | Current [Vercel Terms §4](https://vercel.com/legal/terms), opened 2026-12-10, restricts Hobby to personal or non-commercial use. Actual account plan unknown, so neither compliance nor a confirmed violation can be claimed. Search index snippets of Hobby/fair-use docs lag current opened pages; use actual current terms and actual subscription. No upgrade or transfer authorized. |
| Supabase subscription/project | VERIFIED: organization `hhuagjxjgnrewmzrqebt`, plan `free`, tier `tier_free`; BU'D project `cepmvqqrjcvhyzszqand` ACTIVE_HEALTHY, PostgreSQL 17.11.0.003, ap-south-1 | `get_organization` / `list_projects`, 2026-12-10. Plan is not an invoice or all-services cost statement. No Supabase invoice/usage billing tool exposed. |
| Supabase Free commercial use | INCONCLUSIVE: current official terms §2 grant access for internal business purposes subject to agreed usage limits; pricing describes Free for passion projects/simple sites but states no explicit Free-tier commercial permission or prohibition. | [Terms](https://supabase.com/terms), [pricing](https://supabase.com/pricing), both opened 2026-12-10. No tier-specific commercial authorization proven; no evidence of a non-commercial-only restriction found in inspected pages. D21 commercial eligibility remains conditional pending provider clarification if required, without asserting legal compliance. |
| Supabase backup coverage | VERIFIED PLAN LIMIT: Free does not provide automatic daily backups; current off-site backup freshness and restore readiness NOT VERIFIED | [Official Free backup FAQ](https://supabase.com/kb/faqs/platform/free-plan-backups), updated 2026-10-30 and opened 2026-12-10, says manual CLI backup is available; daily backups require Pro+. `docs/STABILITY_RECOVERY_RUNBOOK.md` itself disclaims backup attestation. Existing historical scoped restore receipts are not a fresh current backup or managed recovery proof. No production dump or restore attempted. |
| Whop revenue, fees and payouts | BLOCKED: no Whop connector tool exposed, no authenticated read-only billing view inspected by this agent | Do not infer fees, settled revenue, net profit or historical-order settlement from source, wallet totals or Vercel READY. No new payment/provider API calls made. |
| Execution Queue | VERIFIED: 10 records, `has_more=false`, read via rows mode | ID 1 Blocked; 2 In review; 3 Blocked; 4 Verified done; 5 Ready; 6 Blocked; 7 Backlog; 8 Backlog; 9 Blocked; 10 In review. No duplicates created, no statuses changed. [Queue](https://app.notion.com/p/9b9a07f98d8a4e63961a6fb585d0a8ba). |
| Evidence sync / recovery alerts | NOT VERIFIED | Queue ID 9 still requires integration secrets; ID 7 still lacks complete restore + alert delivery evidence. Existing scripts and crypto/SQL-fixture tests are preparation, not a successful current remote restore or delivered alert. No credentials read/created. |

## D27 measurement separation

Current owner SQL (`20261027123500_owner_payment_states.sql`) reports user count, available wallet credits, event count, total orders, incomplete checkout drafts and unverified attempts. These have different meanings:

- `orders` includes attempts; `pendingOrders` includes rows without `fulfilled_at` and is not confirmed paid revenue.
- `checkoutNotStarted` and `checkoutUnverified` must retain their labels; neither proves payment or delivered entitlement.
- `slots` is available entitlement, includes administrative/redeem sources, and is not cash or sales revenue.
- Fulfilment receipts/credit ledgers establish delivery, but settled revenue and fees still require provider evidence; refunds/disputes require reconciliation.
- Published, consented star ratings are user feedback, not event usage or conversion rate. Empty/unpublished feedback is not a quality score.
- Vercel/Supabase bills and actual payment-provider fees are expense evidence; project metadata and Free plan labels are not a complete spending ledger.

No mandatory numeric targets, participant tracking or analytics system was added. Net revenue/profit cannot be computed from available evidence.

## Remaining acceptance boundaries

No general FAIL of the scoped runtime changes was established by these fixtures. T3 cannot be fully PASS until actual Vercel subscription/commercial suitability, current backup/isolated recovery and alert evidence, and relevant financial read evidence are supplied. Main protection is a verified open gap requiring separately approved administration. Do not close Queue/stage gates or claim launch acceptance from this audit. Final merge/publication remains owner-gated under D30.
