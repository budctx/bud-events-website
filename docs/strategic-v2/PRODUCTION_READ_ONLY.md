# Production public read-only observation

2026-12-10 (Asia/Riyadh), primary executor, cloud Chrome through browser tools. Baseline main SHA `805d0c6ff08e3c32292e7be9d5137c55540924cd` independently matched by Vercel metadata (T3). This is a public signed-out observation, separate from local synthetic accounts and the candidate UI.

| Observed page/action | Actual result | Limit |
| --- | --- | --- |
| `https://budteam.net/` | Arabic homepage, event CTA, login action and partner/review placeholder text visible | No authenticated account access. |
| Click Bots → `https://budteam.net/bots` | Eight upcoming BU'D-branded bot categories, matching baseline source | Confirms the presentation gap; no actual partner-bot listings inferred. |
| Click Events → `https://budteam.net/events` | Q&C, Mini Games and upcoming Lucky Cards visible | Paid-start/checkout not clicked. |
| Read event price | Both released product buttons displayed 18 SAR with bud10, described relative to base20 and 10% promotion | Display evidence only; not a live provider quote, charge, receipt or settlement. No financial settings changed. |
| Click Q&C sample question and condition | Free sample cards revealed “اذكر دولة” and “تبدأ بحرف س”; five-second sample timer appeared | Public preview only, no paid entitlement/key consumed. |
| Click Designs → `https://budteam.net/designs` | Gallery loaded with “معرضنا قيد التجهيز” | This observation does not diagnose the historical partner publishing ticket or prove owner gallery writes. |
| Click Terms → `https://budteam.net/policies#terms` | Policy center with tabs and existing 11-November revision text displayed | No legal terms, consumer rights, supplier identity or credit expiry changed. |

The connected local-browser attempt reported no connection. The available cloud browser performed these public interactions successfully. Candidate desktop/mobile and owner paths use isolated Playwright Chromium fixtures, as explicitly documented in T1. Production has not been updated by this work.
