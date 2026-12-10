# Scoped component and licence inventory

> **SUPERSEDED BOT OWNERSHIP — owner correction, 2026-12-10:** bots belong to BU’D and are developed by a developer within BU’D. Earlier partner/referral wording and its screenshots below record the previous candidate, not current requirements. See [the correction record](bot-ownership-correction/README.md). Other verified results retain their original SHA and scope.

D22/T1 read-only inventory, 2026-12-10. Scope is components touched or directly relevant to this change, not a whole-repository duplication audit.

| Surface | Existing source reused | Disposition |
| --- | --- | --- |
| Partner bot empty state | `platform-product-card` / `platform-coming-soon` styles already shipped; `lucide-react` Bot | No new visual system, dependency, imagery or unlicensed reference. |
| Owner state badges | `Status` in `src/OwnerViews.tsx` | Reused for overview/detail known states and unknown. No duplicate badge implementation. |
| Owner empty/loading/errors | Existing OwnerPanel lifecycle, BudNotice/BudSkeleton and owner styles | Preserved; data clears on request and error. |
| Shared event journeys | `src/EventJourney.tsx`, `src/BudUI.tsx`, `src/tokens.css` and shared setup/runtime | Unchanged; existing tests retained. |
| Removed bot placeholders | Eight local hard-coded categories, MagicCard/motion/dialog pattern in BotCatalog only | Removed unsupplied listings; shared MagicCard/dialog sources retained for other uses. |

`THIRD_PARTY_NOTICES.md` identifies Lucide as ISC and the existing component packages/patterns and licences. `licenses/` remains unchanged. No new package or licence obligation is introduced; browser audit tooling was installed outside the project and is not shipped. `package.json` changes only the test command to include audit regression coverage. Wider repeated-component refactoring is outside this approved batch and has not been performed.
