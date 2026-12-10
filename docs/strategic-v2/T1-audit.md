# T1 — isolated UX and responsive audit

> **SUPERSEDED BOT OWNERSHIP — owner correction, 2026-12-10:** bots belong to BU’D and are developed by a developer within BU’D. Earlier partner/referral wording and its screenshots below record the previous candidate, not current requirements. See [the correction record](bot-ownership-correction/README.md). Other verified results retain their original SHA and scope.

Date: 2026-12-10 (Asia/Riyadh). Executor: actual delegated `ux_audit` agent (A06 test execution); this is not the independent final A08 review. Baseline: `805d0c6ff08e3c32292e7be9d5137c55540924cd`. Candidate source: `work/strategic-realignment-v2`, with exact final SHA and CI acceptance to be supplied by the integrated execution report.

## Environment and safety

Tests execute actual Chromium DOM interactions against the local Vite application. All `/api/**` requests are intercepted using local synthetic fixtures; unexpected actions fail the test. No real purchase, payment submission, key consumption, grant, or production write occurs. Fixture counts and the account named «حساب اختبار محلي» are test data, not production usage or commercial evidence. Production read-only browsing is separate and must be reported separately.

The environment's `/usr/bin/chromium` launcher was unusable because `/usr/lib/chromium/chromium` is absent. The normal `npx playwright install chromium` failed with CDN HTTP 403. A normal npm-registry environment-only install of MIT-licensed `@sparticuz/chromium@158.0.1` supplied `/tmp/chromium`; this is outside the repository and adds no product dependency. Tests then launched successfully.

## Matrix and scope

| Viewport | Public and account journey | Owner read-only journey | Motion |
| --- | --- | --- | --- |
| 1440 × 900 | PASS | PASS | Reduced |
| 1366 × 768 | PASS | PASS | Reduced |
| 390 × 844 | PASS | PASS | Reduced |
| 375 × 667 | PASS | PASS | Reduced |
| 360 × 800 | PASS | PASS | Reduced |
| 1366 × 600 | PASS | PASS | Reduced |

Public/account journey: Home CTA → Events → How-to dialog → Escape and focus restoration → partner-bot empty state → Designs empty fixture → policy tab selection → account profile → account history. Checks Arabic RTL, no horizontal overflow, interactive visibility, zero page exceptions and zero console errors.

Owner journey: profile → owner overview → users → keys/grants → payments → events → audit → system health. Checks no horizontal overflow and the overview's truthful unknown database state when the response contains no DB-health evidence. This test does not invoke commands or type confirmations.

A separate keyboard test opens the mobile navigation with Enter, closes it with Escape, and proves trigger focus restoration under reduced motion. The matrix is 13 tests total; it does not claim a formal accessibility certification or every possible keyboard path.

The separate normal-motion regression suites cover existing event previews, dialogs, games and journeys; their actual results belong to the integrated test report. These T1 tests do not start paid events. They verify the surrounding catalog and free interaction surfaces only.

## Reproducible checks

```sh
BUD_BROWSER_EXECUTABLE=/tmp/chromium npx playwright test tests/browser/strategic-v2.spec.ts --grep-invert 'baseline screenshots' --workers=2 --reporter=line --output=/tmp/bud-t1-after-results
```

Initial run: **13 passed (23.4s)**. Final run additionally collects console errors: **13 passed (23.2s)**, zero collected page exceptions or console errors. The new suite is included in `npm test`, so CI reruns it on the candidate SHA.

Baseline comparison uses the unchanged checkout at baseline SHA, served on isolated port 4183 inside the same shell/network context as the runner:

```sh
BUD_AUDIT_BASELINE=1 BUD_BROWSER_EXECUTABLE=/tmp/chromium npx playwright test tests/browser/strategic-v2.spec.ts --grep 'baseline screenshots' --workers=1 --reporter=line --output=/tmp/bud-t1-baseline-results
```

Baseline result: **1 passed (8.5s)**. An earlier attempt failed because a separate shell's localhost server was unreachable; it is retained as an environment attempt, not a product failure or PASS. The baseline capture is skipped by default in normal CI, and is not necessary to repeat after the historical screenshots exist.

## Actual before / after evidence

Screenshots are in [evidence](evidence/). Desktop 1440×900 and mobile 390×844 have matched before and after frames for both modified areas; candidate screenshots also cover the remaining matrix sizes.

| Area | Baseline observed | Candidate observed | Evidence |
| --- | --- | --- | --- |
| Bots | Eight BU'D-branded upcoming cards and launch wording | Honest partner referral role and «لا توجد بوتات معروضة حاليًا»; no fake listings or purchase control | `bots-before-1440x900.png`, `bots-after-1440x900.png`, `bots-before-390x844.png`, `bots-after-390x844.png` |
| Owner overview | Green «سليم» despite missing health evidence in same synthetic fixture | Neutral «غير معروف» and label describing the last available DB state | `owner-before-1440x900.png`, `owner-after-1440x900.png`, `owner-before-390x844.png`, `owner-after-390x844.png` |

Visual inspection performed on candidate mobile bots at 375×667, candidate desktop owner at 1440×900 and candidate mobile owner at 390×844: readable wrapping, visible controls and no overlapping content in these frames. This is a sampled visual review in addition to the full viewport geometry checks, not a claim of inspecting every screenshot pixel.

D17 caveat: short mobile pages and the owner dashboard retain vertical scrolling when content exceeds viewport height. The 375×667 bot screenshot is taller than its viewport, and mobile owner overview spans multiple screens. No universal zero-scroll claim is made; the tests establish no horizontal clipping, and navigation remains usable. No redesign was authorized by this finding.

## Component inventory, bounded to evidence

`src/BudUI.tsx` already centralizes notices/toasts, badges/status, steps, skeletons, tooltips, popovers and `BudDialog`. Shared tokens and identity remain in `src/tokens.css`. The new bot empty state reuses the existing product-card / coming-soon styling and an existing Lucide icon; it introduces no UI library or custom theme.

Native dialogs also exist in `OwnerViews.tsx`, `OwnerPanel.tsx`, `RedeemDialog.tsx`, `EventSetupDialog.tsx`, `ReviewModal.tsx` and other event files. Their presence alone does not establish harmful duplicate behavior; owner record/command dialogs have distinct scopes. No proven duplication justifies a migration or redesign in this package. The audit did not perform a whole-repository licensing or component-equivalence certification.

## Limits and follow-up

- Local fixtures prove UI behavior for the supplied responses; they do not prove the live owner account, real partner publishing, live revenue, provider health, or OAuth configuration.
- Empty designs and public partners are intentional fixtures. No claim is made that live galleries contain no data.
- Final browser/CI regression results and actual candidate SHA remain required in the integrated report.
- No additional UX defect was reproduced in these bounded paths that requires an out-of-scope implementation change.
