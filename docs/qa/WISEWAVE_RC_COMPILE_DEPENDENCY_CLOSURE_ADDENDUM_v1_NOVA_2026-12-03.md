# WISEWAVE — RC Compile Dependency Closure Addendum v1.0

**Date:** 2026-12-03  
**From:** Nova  
**To:** Founder / Tree / Lumen / Acting Aurora  
**Under:** Founder RC Compile Closure & Dependency Integrity · Tree classification Outcome **B**  
**Tree receipt:** `C:\tree\.openclaw\workspace\qa\RC_COMPILE_DEPENDENCY_CLASSIFICATION_TREE_2026-12-03.md`  
**Fail report:** `docs/qa/WISEWAVE_RC_ISOLATED_COMMIT_CLEAN_SHA_VERIFICATION_REPORT_v1_NOVA_2026-12-03.md`

```text
OUTCOME: B — ARCHITECTURAL DEPENDENCY BLOCKER
Planning only — no implementation · no commit · no amend · no push/pull/merge
RC branch rc/flags-off-v1 preserved (23bb671 · e09a593 · aec9601)
Dirty Working Tree product code not modified under this filing
No stubs · No weakened compiler checks · No provider · No Preview
```

---

## 0. Required outcome (Founder §8)

**B — ARCHITECTURAL DEPENDENCY BLOCKER**

The accepted local turn **always** calls `resolveKeepHistoryAccess` → `readKeepHistoryOwner`, which queries `ww_v2_keep_read_permits`. The Keep-read **flag is not consulted**. Freeze schema (`32f0080`) has **no** WwV2 models. Those models exist only as **+47 uncommitted** lines in the dirty `prisma/schema.prisma`.

| Path | What it proves |
|---|---|
| **Alt-Compile** | Path-named file list can restore `tsc` / `build` / harness on the isolated SHA |
| **Alt-Schema** | Real-database Hosted Preview / persist smoke needs the three WwV2 tables (+ migration) |
| Neither | Authorized for implementation under this letter |

Removing the Keep query or faking an empty result in product code would **change accepted turn behavior** — **not** an alternative (Tree).

---

## 1. Preserved RC state

| Item | Value |
|---|---|
| Branch | `rc/flags-off-v1` |
| Worktree | `c:\github\chatkit\easy-openai-chatkit-app-rc-flags-off` |
| Tip | `aec96018d344e53522ccb32744bc35e43dc0d8fd` |
| Commits | `23bb671` substrate · `e09a593` core · `aec9601` docs |
| Remote +17 | Still **not** integrated |
| Preview scope | Quiet · P2 · D1 · D2 · A0 · persist · five flags **OFF** · A1 deferred |

---

## 2. Tree classification (incorporated)

### 2.1 REQUIRED — compile the accepted turn (WT source; no stubs)

| Path | Source version | Notes |
|---|---|---|
| `lib/wisewave-chat-turn-response.ts` | Dirty WT `??` | Response harden helper |
| `lib/wisewave-distinction-salvage.ts` | Dirty WT `??` | Salvage helper (EN/ZH paths) |
| `lib/wisewave-evidence-source-validator.ts` | Dirty WT `??` | S5; dormant unless its enablement path is on |
| `lib/wisewave-extraction-block-withhold.ts` | Dirty WT `??` | **No effect** unless its flag is exact `true` |
| `lib/wisewave-first-question-affordance.ts` | Dirty WT `??` | Leave invitation flag **unset** |
| `lib/wisewave-hcos-v3-runtime.ts` | Dirty WT `??` | Suffix empty unless `ENABLE_HCOS_V3_RUNTIME=true` |
| `lib/wisewave-m2-02-response-sufficiency.ts` | Dirty WT `??` | Sufficiency / Class4 dependency |
| `lib/wisewave-p1-reflection-literacy.ts` | Dirty WT `??` | Import present; FRL stays off unless flagged |
| `lib/wisewave-presentation-recovery.ts` | Dirty WT `??` | **No effect** unless its flag is exact `true` |
| `lib/wisewave-relational-promise-live-voice-frames.ts` | Dirty WT `??` | S4 frames substrate |
| `lib/wisewave-relational-promise-revised-gate-boundary.ts` | Dirty WT `??` | S4 boundary |
| `lib/wisewave-response-governance-steps.ts` | Dirty WT `??` | Step names only |
| `lib/wisewave-s1-purpose-contract.ts` | Dirty WT `??` | S1 purpose; Gate 1 remains REVISE |
| `lib/wisewave-v2-keep-history-guard.ts` | Dirty WT `??` | **Every turn** access gate |
| `lib/wisewave-v2-keep-read.ts` | Dirty WT `??` | Access decision helper; spaces stay off |
| `lib/wisewave-v2-keeps.ts` | Dirty WT `??` | Keep types/helpers |
| `lib/wisewave-v2-keep-store.ts` | Dirty WT `??` | **`$queryRaw` → `ww_v2_keep_read_permits`** |
| `lib/wisewave-v2-spaces.ts` | Dirty WT `??` | Imported by Keep reader; spaces **off** |

### 2.2 REQUIRED — replace freeze blobs with accepted WT versions

| Path | Why |
|---|---|
| `lib/chat-identity.ts` | Adds `trustedUserIdFromBearer`; missing bearer → `null` (not cookie session) |
| `lib/wisewave-drift-suppression-fallback.ts` | Adds `adviceOnlyAsideFromLength` |
| `lib/wisewave-relational-promise-guard.ts` | **Local** file, not remote `origin/main` copy |

### 2.3 Already on freeze — leave unchanged

- `lib/wisewave-relational-promise-canonicalize.ts`  
- `lib/wisewave-p0-opening-detection.ts`  
- `lib/wisewave-p0-reflection-modes.ts`  
- `lib/wisewave-p1-first-mild-insight.ts`  

### 2.4 CONDITIONAL — paired tests

Include `*.test.ts` (and presentation-recovery replay test) **only** when a mandated verification command imports them. They do not change the running turn.

Known paired tests in dirty WT (for the verification matrix):

| Module | Test path(s) |
|---|---|
| chat-turn-response | `lib/wisewave-chat-turn-response.test.ts` |
| distinction-salvage | `lib/wisewave-distinction-salvage.test.ts` |
| evidence-source-validator | `lib/wisewave-evidence-source-validator.test.ts` |
| extraction-block-withhold | `lib/wisewave-extraction-block-withhold.test.ts` |
| first-question-affordance | `lib/wisewave-first-question-affordance.test.ts` |
| hcos-v3-runtime | `lib/wisewave-hcos-v3-runtime.test.ts` |
| m2-02 | `lib/wisewave-m2-02-response-sufficiency.test.ts` |
| p1-reflection-literacy | `lib/wisewave-p1-reflection-literacy.test.ts` |
| presentation-recovery | `lib/wisewave-presentation-recovery.test.ts`, `…-replay.test.ts` |
| revised-gate-boundary | `lib/wisewave-relational-promise-revised-gate-boundary.test.ts` |
| s1-purpose-contract | `lib/wisewave-s1-purpose-contract.test.ts` |
| v2-keep-read | `lib/wisewave-v2-keep-read.test.ts` |
| v2-spaces | `lib/wisewave-v2-spaces.test.ts` |
| drift-suppression-fallback | `lib/wisewave-drift-suppression-fallback.test.ts` |
| relational-promise-guard | `lib/wisewave-relational-promise-guard.test.ts` |

### 2.5 EXCLUDE

- `package.json`, site/mobile trees, S4 harvest, remainder of dirty tree  
- Dirty edits to `components/wisewave-site/MobileOpenAppBanner.tsx`, `lib/wisewave-v2-marketing-routes.ts` (marketing-route; not compile closure)  
- Do **not** drop site from `tsconfig.json`  
- Do **not** fabricate an image module type to hide `icon.png` errors  
- Icon import already on freeze — treat as separate freeze/site issue if it blocks `tsc`, not by weakening checks  

### 2.6 ESCALATE — schema (not compile-only)

| Artifact | Maps to | In freeze? | In dirty schema? |
|---|---|---|---|
| `WwV2Keep` | `ww_v2_keeps` | **No** | Yes (+47 block) |
| `WwV2KeepReadPermit` | `ww_v2_keep_read_permits` | **No** | Yes |
| `WwV2StageGrant` | `ww_v2_stage_grants` | **No** | Yes |

No stub may replace `readKeepHistoryOwner` / the permit query (Tree).

---

## 3. Direct / transitive inventory (runtime risk)

```text
POST /api/chat/turn  (accepted WT)
  → resolveKeepHistoryAccess(request, sessionId)   // every request (~2063)
       → readKeepHistoryOwner(conversationId)      // wisewave-v2-keep-store
            → prisma.$queryRaw … ww_v2_keep_read_permits
       → keepHistoryAccess({ permitExists, bearerUserId, ownerId })
            → trustedUserIdFromBearer(request)     // chat-identity (local)
  → … Quiet / P2 / D1 / D2 / A0 / persist only after access allows
```

| Environment | Compile file list alone | Real DB without WwV2 tables |
|---|---|---|
| `tsc` / `next build` | Achievable with §2.1–2.2 | Same |
| Full-route harness | May pass (`$queryRaw` mocked empty) | Same false comfort |
| Real Postgres turn | **Unsafe** — query fails before Quiet/P2/persist | **Fail** |

**Spaces / Keep product claims:** remain **OFF** for flags-OFF Preview. Schema presence ≠ hosted WW-V2 activation.

---

## 4. Expected changes to the committed tree (if later authorized)

### 4.1 Alt-Compile (file-only) — does **not** close real-DB safety

Additive commit on `rc/flags-off-v1` (path-named only):

1. Copy §2.1 modules from dirty WT into RC worktree.  
2. Replace §2.2 three files with dirty WT versions.  
3. Add CONDITIONAL tests required by verification commands.  
4. **Do not** add `prisma/schema.prisma` WwV2 models under this alternative.  
5. Re-run §7 verification in a **clean** checkout of the new tip.

**Result claim allowed:** “clean SHA compiles and harnesses.”  
**Result claim forbidden:** “safe for Hosted Preview against a real database.”

### 4.2 Alt-Schema (real-database closure) — needs **separate** Founder auth

In addition to Alt-Compile:

1. Add **only** the three WwV2 models already in the accepted dirty schema diff (no other schema drift).  
2. Add the **migration** that creates `ww_v2_keeps`, `ww_v2_keep_read_permits`, `ww_v2_stage_grants`.  
3. Deploy/migrate Preview DB.  
4. Tree note: **no permit row** leaves ordinary chat open; query must succeed (empty result OK).

**Not approved** under this planning letter.

### 4.3 Explicitly out of scope

- Stubs / fabricated exports / skipping `tsc` paths  
- Removing or bypassing Keep history access in turn  
- Merging `origin/main` +17  
- Turning on inventory five, WW-V2 spaces, Keep-read product surfaces, A1  
- `git add -A` · amending prior RC commits  

---

## 5. Database / migration requirement

| Question | Answer |
|---|---|
| Required for `tsc` alone? | **No** |
| Required for real-DB turn / Hosted Preview smoke? | **Yes** — at least `ww_v2_keep_read_permits` (Tree: all three models from accepted diff) |
| Migration exists in dirty WT? | Must be inventoried at implementation time; if absent, generate from the three models only under schema auth |
| Runtime compatibility | Postgres; Prisma client regenerate after schema add |

---

## 6. Minimal additive commit plan (future narrow implementation letter only)

**Not executed now.**

| Step | Commit (draft) | Contents |
|---|---|---|
| C4 | `rc(compile-closure): REQUIRED WT modules + identity/drift/S4 guard` | §2.1 + §2.2 |
| C5 | `rc(compile-closure): conditional verification tests` | §2.4 as mandated |
| C6 *(only if schema letter)* | `rc(schema): WwV2 keep/permit/grant models + migration` | §2.6 |

After each: clean-worktree verify §7. Stop if any unexpected product behavior appears → return to Tree.

---

## 7. Verification commands (clean environment; future)

Reference implementation source: accepted dirty WT.  
**Final verification environment:** clean checkout/worktree of the **committed** tip only.

```text
# flag inspection (expect all unset / not exact true)
# ENABLE_P1_CONTINUE_STUCK_MODEL_PATH
# ENABLE_CLASS4_CLARIFICATION_PRESENTATION
# ENABLE_P3_R1_REPORTED_SPEECH
# ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT
# ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE
# ENABLE_WW_V2_SPACES / ENABLE_WW_V2_KEEP_READ / ENABLE_HCOS_V3_RUNTIME / presentation-recovery / extraction-withhold / FRL / first-question — unset

npx tsc --noEmit
npm run build
npm run test:full-route-harness
npx vitest run lib/wisewave-quiet-completion-insight.test.ts
npx vitest run lib/wisewave-continuity-grammar.test.ts
npx vitest run lib/wisewave-pre-persist-suppress-diagnostics.test.ts
npx vitest run lib/wisewave-p2-unified-discipline.test.ts
npx vitest run lib/wisewave-chat-turn-boundary.test.ts
npx vitest run lib/wisewave-p1-turn-handoff.test.ts lib/wisewave-p0-safety-override.test.ts
npx vitest run lib/wisewave-durable-insight-c1.test.ts lib/wisewave-durable-insight-c2.test.ts
npx vitest run lib/wisewave-p3-r1-reported-speech.test.ts
npx vitest run lib/wisewave-class4-clarification-presentation.test.ts
npx vitest run lib/wisewave-p1-continue-stuck-model-path.test.ts
# plus CONDITIONAL tests staged in C5
```

**Lumen:** flags-OFF AC unchanged — `docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md`.  
Real-DB Preview smoke remains **blocked** until Alt-Schema is separately authorized and migrated.

---

## 8. Rollback instructions (future)

| Layer | Rollback |
|---|---|
| C4/C5 file commits | `git revert` those commits on `rc/flags-off-v1` (prefer revert over reset if shared) |
| C6 schema | Revert migration + schema models; redeploy; confirm permit query absent again only if turn no longer imports Keep store — otherwise do not leave turn calling missing tables |
| P2 | Targeted section revert per prior CTRL-P2 procedure (unchanged) |
| Inventory flags | Unset ENABLE_* |

---

## 9. Alternatives summary (for Founder)

| ID | Contents | Unlocks | Does not unlock | Auth now? |
|---|---|---|---|---|
| **Alt-Compile** | §2.1–2.2 (+ conditional tests) | Clean `tsc`/`build`/harness | Real-DB Hosted Preview | **No** — needs narrow Founder implement letter |
| **Alt-Schema** | Alt-Compile + 3 WwV2 models + migration | Real-DB turn + Preview smoke path | Inventory flag ON claims | **No** — separate escalate auth |
| **Non-alternative** | Remove/fake Keep query | — | Violates accepted turn | **Rejected** |

---

## 10. Asks

### Tree

Confirm this addendum matches your classification receipt. Choose which alternative (if either) may be requested for Founder implement auth. Confirm StageGrant inclusion with Keep/Permit (Nova follows “three models in accepted diff”).

### Lumen

Ack Outcome **B**. Preserve flags-OFF AC. After a future green clean SHA: confirm regression coverage; do not treat harness-green alone as Hosted Preview DB proof.

### Aurora

No copy change. Limited Preview quality scope / watchpoints unchanged when a green SHA exists.

---

## 11. Nova request (not execution)

**COMPILE CLOSURE READY for planning only — implementation NOT READY.**

Request a **separate narrow Founder letter** if Tree confirms one of:

1. **AUTHORIZE ALT-COMPILE IMPLEMENTATION** on `rc/flags-off-v1` (files only), or  
2. **AUTHORIZE ALT-SCHEMA + ALT-COMPILE** (files + three models + migration),  

each with path-named commits, clean-SHA re-verify, no `git add -A`, no remote merge, no Preview deploy inside the same letter unless explicitly added.

---

## 12. Standing

| Item | Status |
|---|---|
| Outcome | **B — ARCHITECTURAL DEPENDENCY BLOCKER** |
| Implementation under this letter | **None** |
| RC commits | **Preserved** |
| Dirty WT product code | **Unmodified** |
| Hosted Preview | **HOLD** |
| Five inventory flags | **OFF** |
| A1 | **Deferred** |

**END — RC Compile Dependency Closure Addendum v1.0**
