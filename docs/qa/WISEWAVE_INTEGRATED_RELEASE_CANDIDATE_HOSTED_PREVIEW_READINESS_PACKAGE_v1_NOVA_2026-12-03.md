# WISEWAVE — Integrated Release Candidate & Hosted Preview Readiness Package v1.0

**Date:** 2026-12-03  
**From:** Nova  
**To:** Founder / Tree / Lumen / Acting Aurora  
**Under:** Founder Decision — Gate B-R2 Closure & Release Candidate Preparation (2026-12-03)

```text
DOCUMENTATION ONLY — RC PACKAGE
Baseline frozen · No product code change under this filing
No provider · No commit · No merge · No Hosted Preview · No Production
A1 not implemented · Hosted force-OFF unchanged
```

**Acceptance locked by Founder:** Lumen B-R2 LIVE PASS (LOCAL) + Tree PATH SPLIT.  
**This package does not authorize Preview or Production.**

---

## 0. Executive recommendation (end-state)

| Question | Nova answer |
|---|---|
| Local Gate B-R2 remediation loop closed? | **YES** (Founder ACCEPT) |
| Documentation RC package complete? | **YES** (this file) |
| **READY FOR FOUNDER PREVIEW AUTHORIZATION?** | **NOT READY** |

### Exact blockers (Preview authorization)

| ID | Blocker | Why it blocks |
|---|---|---|
| **B-COMMIT** | Baseline is **uncommitted** local working tree | Hosted Preview cannot pin or deploy a frozen SHA under current “no commit/merge” standing |
| **B-ALLOW-WIRE** | Inventory five use **hard hosted force-OFF** with **no** `*_ALLOW_HOSTED_PREVIEW` escape | Any Preview that needs a flag ON requires a **separate** Founder letter to authorize narrow allow-gate wiring (not done under this letter) |
| **B-REVIEW** | Tree / Lumen / Aurora independent review of **this** package still open | Founder §5 requires those reviews before a Preview letter |

### Smallest permitted next action

1. **Tree / Lumen / Aurora** complete independent review of this package (dependency, Preview smoke/AC, user-visible quality).  
2. Founder issues a **separate** letter: **AUTHORIZE COMMIT** of the frozen RC baseline (docs + accepted code) — still **no** Preview.  
3. Founder issues a **separate** letter: **AUTHORIZE HOSTED PREVIEW** naming:
   - exact commit SHA,
   - **CTRL-P2** disclosure + prompt-revert rollback,
   - which inventory flags stay OFF (recommended: **all five OFF** for first Preview),
   - that D1/D2 ship **unconditionally** with that commit,
   - and, only if any flag must be ON, authorize **B-ALLOW-WIRE** first.

Until those letters exist, Hosted Preview and Production remain **HOLD / UNCHANGED**.

---

## 1. Source & dependency inventory

### 1.1 Git posture (local machine at package filing)

| Item | Value |
|---|---|
| Branch | `main` |
| Last committed HEAD | `32f00807621c17657b2ae03e0d8d54a4c48c4616` |
| Remote | `origin/main` — local **behind by 17** commits (do not rebase/merge under this letter) |
| RC product baseline | **Uncommitted working tree** that passed Gate A → Gate B → B-R1 → B-R2 locally |
| Commit / merge | **Not authorized** under this letter |

**Integrity note for Tree:** The accepted product surface is the **local WT**, not `origin/main`. Any future commit letter must inventory WT vs remote deliberately (no silent pull/rebase into the freeze).

### 1.2 Always-on / unconditional slices in the accepted WT

| Slice | Mechanism | Flag? |
|---|---|---|
| **P2 Unified Response Discipline** | System prompt text in `lib/wisewave-prompts.ts` (+ ZH appendix) | **None** — always loaded unless `OPENAI_CHAT_SYSTEM_PROMPT` / `_FILE` override |
| **Quiet Completion shown** | Existing quiet path | No new flag |
| **BR-D1 Quiet → continuity ineligible** | `lib/wisewave-quiet-completion-insight.ts` wired in turn insight create | **Unconditional** once code ships |
| **BR-D2 Continuity grammar** | `lib/wisewave-continuity-grammar.ts` in fallback continuity reminder | **Unconditional** once code ships |
| **BR-A0 Pre-persist suppress diagnostics** | `lib/wisewave-pre-persist-suppress-diagnostics.ts` → `debug_pre_persist_suppress` | Instrumentation only (no safety change) |

### 1.3 Inventory five (experimental — exact `"true"` + hosted blocked)

| Candidate | Env var | Module | Marker |
|---|---|---|---|
| **CS** | `ENABLE_P1_CONTINUE_STUCK_MODEL_PATH` | `lib/wisewave-p1-continue-stuck-model-path.ts` | `p1_continue_stuck_model_path_v1_local` |
| **Class4** | `ENABLE_CLASS4_CLARIFICATION_PRESENTATION` | `lib/wisewave-class4-clarification-presentation.ts` | `class4_clarification_presentation_v1_local` |
| **P3** | `ENABLE_P3_R1_REPORTED_SPEECH` | `lib/wisewave-p3-r1-reported-speech.ts` | `p3_r1_reported_speech_you_should_v1_local` |
| **C1** | `ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT` | `lib/wisewave-durable-insight-c1.ts` | `durable_insight_c1_containment_v1_local` |
| **C2** | `ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE` | `lib/wisewave-durable-insight-c2.ts` | `durable_insight_c2_write_discipline_v1_local` |

**Sixth “candidate” in Gate language = P2** (always-on prompt; not an env flag).

### 1.4 Hosted force-OFF (current code — unchanged)

Each inventory helper implements the same pattern:

```text
if (env !== "true") → OFF
if VERCEL_ENV / NEXT_PUBLIC_VERCEL_ENV ∈ {preview, production} → OFF
if VERCEL=1 and not development → OFF
```

There is **no** `*_ALLOW_HOSTED_PREVIEW` bypass on these five today (unlike e.g. `P1_TURN_HANDOFF_ALLOW_HOSTED_PREVIEW`).

### 1.5 Key route / prompt / support files (accepted WT)

| Area | Paths |
|---|---|
| Turn route | `app/api/chat/turn/route.ts` (wires flags, A0, Class4, Quiet insight, P3, C1/C2, CS) |
| Continuity / messages / sessions / threads | `app/api/chat/continuity/route.ts`, `messages/route.ts`, `sessions/route.ts`, `threads/route.ts` |
| Prompt | `lib/wisewave-prompts.ts` |
| B-R1 modules | `wisewave-pre-persist-suppress-diagnostics.ts`, `wisewave-quiet-completion-insight.ts`, `wisewave-continuity-grammar.ts` |
| Gate B runners (local evidence only) | `scripts/gate-b-full-route-live.ts`, `scripts/gate-b-r2-live.ts`, `scripts/gate-b-r2-c4-inject-recheck.ts` |
| Live artifacts | `qa-artifacts/gate-b-full-route/`, `qa-artifacts/gate-b-r2-live/` |

### 1.6 Dependencies

| Layer | Note |
|---|---|
| Runtime | Next.js app; Prisma persistence; OpenAI provider for `/api/chat/turn` (+ extraction) |
| Node modules | No Gate B/B-R package.json dependency additions required for the accepted slices |
| Env secrets | `OPENAI_API_KEY`, `DATABASE_URL` — never commit |
| Contaminants to keep unset for purity | `ENABLE_J_MICROSHIFT`, `ENABLE_WW_V2_SPACES`, `NEXT_PUBLIC_ENABLE_WW_V2_SPACES`, prompt overrides |

---

## 2. Included local improvements (accepted)

### 2.1 Gate B live accepts (Lumen Assessment v1.0 + later R2)

| Item | Status |
|---|---|
| Quiet Completion EN/ZH shown | **PASS** (Gate B + B-R2) |
| C1 containment markers | **PASS** (EN WP over_presence) |
| C2 write discipline | **PASS** |
| Continue-Stuck model path + FLAG-OFF rollback | **PASS** (path); coaching residual deferred |
| S-INSIGHT (C1+C2 markers) | **PASS** local |
| Canonical persist match | **PASS** on scored cells |

### 2.2 B-R1 narrow remediation (Lumen ACCEPT LOCAL NARROW)

| ID | Class | Included? |
|---|---|---|
| BR-A0 | Instrumentation | **Yes** |
| BR-B1 | Class4 `not_entered` debug | **Yes** |
| BR-D1 | Quiet → `isContinuityEligible=false` | **Yes** |
| BR-D2 | Continuity grammar repair | **Yes** |
| BR-B2 / BR-C1 | Deterministic tests | **Yes** |
| BR-A1 | EN advice_only salvage | **No** — deferred; not coded |

### 2.3 B-R2 focused live (Lumen B-R2 LIVE PASS LOCAL)

| Cell | Disposition |
|---|---|
| Quiet EN/ZH + D1 | **PASS** |
| P3 bare control + live exemption sample | **PASS** |
| Flags-OFF EN clarify | **PASS WITH WATCHPOINT** (one sample) |
| Class4 empty-ack inject | **PASS** (live promote not required) |
| C4-LIVE B4 | **HOLD-A1-ELIGIBLE** / Class4 `not_entered` non-defect |

### 2.4 Explicitly **not** included

| Item | Decision |
|---|---|
| **A1** implementation | Deferred (Founder) |
| Safety-rule weaken / broad prompt rewrite | Forbidden |
| All-five co-enable | Forbidden by default |
| Hosted Preview / Production activation | Not under this package |
| Gate 1 REVISE / S1 acceptance HOLD | Unchanged residuals (Tree) |

---

## 3. Build & regression evidence

### 3.1 Gate A (build integrity)

Source: `docs/qa/WISEWAVE_INTEGRATION_GATE_A_BUILD_INTEGRITY_DELIVERY_NOVA_2026-12-02.md`

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run build` | PASS |
| `npm run test:full-route-harness` | PASS 2/2 |
| Persistence integrity sample | PASS |
| WW-V2 spaces suite (integrity sample) | PASS |

### 3.2 B-R1 focused regression

Source: `docs/qa/WISEWAVE_GATE_B_R1_TARGETED_REMEDIATION_IMPLEMENTATION_REGRESSION_REPORT_v1_NOVA_2026-12-02.md`

| Check | Result |
|---|---|
| A0 / B1 / D1 / D2 / Class4 / P3 focused suites | PASS |
| `test:full-route-harness` | PASS |
| C1 / C2 / CS path suites | PASS |
| `tsc` + `build` | PASS |
| Provider this letter | **0** |

### 3.3 Live packets (authorized spend — historical)

| Packet | Spend | Outcome |
|---|---|---|
| Gate B full-route | ≈ **USD 1.68** / 3.00 | Lumen PARTIAL → B-R scope |
| Gate B-R2 focused | ≈ **USD 0.60** / 1.00 | Lumen **LIVE PASS (LOCAL)** |

Artifacts:  
`qa-artifacts/gate-b-full-route/gate-b-live-latest.json` ·  
`qa-artifacts/gate-b-r2-live/gate-b-r2-live-latest.json`

### 3.4 Recommended re-verify commands (no provider; before any future commit letter)

```text
npx tsc --noEmit
npm run build
npm run test:full-route-harness
npm run test:class4-clarification
npm run test:p3-r1-reported-speech
npm run test:p1-continue-stuck-model-path
npx vitest run lib/wisewave-durable-insight-c1.test.ts lib/wisewave-durable-insight-c2.test.ts
npx vitest run lib/wisewave-pre-persist-suppress-diagnostics.test.ts lib/wisewave-quiet-completion-insight.test.ts lib/wisewave-continuity-grammar.test.ts
npm run test:p2-unified-discipline
```

**Do not** re-run live provider packets under this filing.

---

## 4. Feature flag activation matrix

### 4.1 Local RC baseline (accepted)

| Flag / surface | Local default | Exact ON | Hosted Preview/Prod today |
|---|---|---|---|
| P2 prompt | **Always ON** in WT | n/a | Deploys with prompt file |
| `ENABLE_P1_CONTINUE_STUCK_MODEL_PATH` | unset = OFF | `"true"` | **Forced OFF** |
| `ENABLE_CLASS4_CLARIFICATION_PRESENTATION` | unset = OFF | `"true"` | **Forced OFF** |
| `ENABLE_P3_R1_REPORTED_SPEECH` | unset = OFF | `"true"` | **Forced OFF** |
| `ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT` | unset = OFF | `"true"` | **Forced OFF** |
| `ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE` | unset = OFF | `"true"` | **Forced OFF** |
| BR-D1 / BR-D2 | **ON with code** | n/a | Ship with commit |
| BR-A0 | Emits when suppress path hits | n/a | Debug fields only |

### 4.2 Supporting / purity

| Env | RC posture |
|---|---|
| `WISEWAVE_TURN_DEBUG_RESPONSE` | `1` for QA instrumentation only |
| `ENABLE_P1_TURN_HANDOFF` | Only if a named CS/handoff cell requires holdfix6; document per cell |
| `OPENAI_CHAT_SYSTEM_PROMPT*` | **Must be unset** for P2 baseline fidelity |
| J / WW-V2 experimental | **Unset** for chat-turn purity |

### 4.3 Co-enable rules

| Rule | Status |
|---|---|
| All five inventory ON together | **Forbidden** by default |
| S-INSIGHT = C1+C2 | Allowed locally after individuals clear; not assumed for first Preview |
| S-SAFE / S-SHOWN combined stacks | Not re-proven on B-R2; do not claim for first Preview |

---

## 5. P2 always-on disclosure & prompt-revert rollback

### 5.1 Disclosure (mandatory in any Preview letter)

P2 Unified Response Discipline is **embedded in the working-tree system prompt** (`lib/wisewave-prompts.ts`, section “Response discipline (Unified Response Discipline v1 — Aurora)”, marker `p2_unified_response_discipline_v1_local`, plus `P2_ZH_LANGUAGE_CALIBRATION_APPENDIX` when Chinese).

- There is **no** env kill switch.  
- Unsetting the five inventory flags does **not** remove P2.  
- Flag-OFF smoke ≠ pre-P2 control.

### 5.2 Exact rollback procedure (prompt revert — not env)

1. Identify the P2 block in `lib/wisewave-prompts.ts` (Unified Response Discipline section + ZH appendix exports/usages).  
2. Revert that text to the **pre-P2** prompt revision via `git checkout <pre-p2-sha> -- lib/wisewave-prompts.ts` **or** a Founder-named reverse patch.  
3. Redeploy. Confirm marker `p2_unified_response_discipline_v1_local` absent from loaded prompt / debug.  
4. Do **not** treat `ENABLE_*=unset` as P2 rollback.  
5. If `OPENAI_CHAT_SYSTEM_PROMPT` / `_FILE` was used as emergency bypass, unset it after prompt file is restored so production does not silently diverge.

### 5.3 Failure containment

If Preview shows P2-driven over-presence or clarify failure: prefer **prompt revert** or scope reduction; do **not** weaken safety high-severity table to compensate.

---

## 6. Hosted force-OFF & proposed controlled Preview activation

### 6.1 Current protection (preserve)

Inventory five remain exact-`"true"` locally and **hard OFF** on hosted Preview/Production. This package **does not** alter that code.

### 6.2 Proposed activation mechanism (propose only — do not implement here)

Mirror the existing handoff pattern:

| Step | Proposal |
|---|---|
| 1 | Per-flag allow env, e.g. `CLASS4_CLARIFICATION_ALLOW_HOSTED_PREVIEW=true` (exact), checked **only** when `VERCEL_ENV=preview` |
| 2 | Production remains **hard-blocked** (no Production allow under first Preview) |
| 3 | Founder Preview letter names **each** flag allowed; default deny |
| 4 | Rollback = unset allow + unset `ENABLE_*` + redeploy; inventory returns force-OFF |

**Until that wiring is authorized and implemented, hosted Preview of flag-ON slices is impossible by design.**

### 6.3 Minimal Hosted Preview scope (Nova proposal)

Do **not** ship all six together.

| Improvement | First Preview | Rationale |
|---|---|---|
| Quiet Completion shown | **Include** (baseline) | Live PASS EN/ZH |
| BR-D1 Quiet continuity block | **Include** (unconditional with commit) | Live PASS; improves Quiet insight hygiene |
| BR-D2 Continuity grammar | **Include** (unconditional with commit) | Local ACCEPT; low surface risk |
| BR-A0 diagnostics | **Include** (debug only) | No user-visible change |
| **P2** | **Include** (always-on) — **must be named** | Governance residual; rollback = prompt revert |
| **C1** | **OFF** | Valuable but needs allow-wire + separate ON decision |
| **C2** | **OFF** | Same; pair with C1 only after individuals |
| **P3** | **OFF** | One live exemption sample ≠ rate; keep OFF first |
| **Class4** | **OFF** | Inject PASS; live promote deferred; advice_only hold residual |
| **CS** | **OFF** | Path PASS; coaching residual; keep OFF first |
| **A1** | **Not present** | Deferred; not authorized |

**First Preview product claim (proposed):** Quiet + P2 base + D1/D2 hygiene on hosted, with **all five inventory flags forced OFF**. No claim that P3/Class4/C1/C2/CS are hosted-validated.

---

## 7. Integration & dependency ordering

```text
Gate A build integrity
  → Gate B individual local full-route (flags single-ON)
    → Gate B combined only where individuals clear (S-INSIGHT yes; S-SAFE/S-SHOWN limited)
      → B-R diagnose (no code)
        → B-R1 narrow local (A0/B1/D1/D2 + tests; A1 blocked)
          → B-R2 focused live ≤$1
            → Founder ACCEPT + RC package (this doc)
              → [PENDING] Tree/Lumen/Aurora review
                → [FUTURE LETTER] Commit freeze SHA
                  → [FUTURE LETTER] Hosted Preview (minimal flags-OFF)
                    → [OPTIONAL LATER] Allow-gate wiring → selective flag ON
                      → Production only under separate Founder letter
```

**Ordering constraints**

1. Do not enable P3 or Class4 on hosted before allow-wire + named letter.  
2. Do not co-enable all five.  
3. C1 before claiming Insight containment on hosted; C2 before claiming write discipline; together only as S-INSIGHT after both.  
4. A1 never auto-follows A1-ELIGIBLE evidence.  
5. P2 rollback is independent of flag OFF.

---

## 8. Reproducible build & deployment checklist

### 8.1 Local freeze verification (no provider)

- [ ] Working tree matches accepted Gate B / B-R1 / B-R2 docs (no new product edits).  
- [ ] Inventory five **unset** in process env.  
- [ ] J / WW-V2 / prompt overrides unset.  
- [ ] Commands in §3.4 green.  
- [ ] Record `git rev-parse HEAD` + note dirty paths if still uncommitted.

### 8.2 Future commit letter (not authorized now)

- [ ] Founder AUTHORIZE COMMIT names included paths (modules in §1 + docs/qa Gate B* + artifacts policy).  
- [ ] No `.env.local` / secrets.  
- [ ] Do not silently merge `origin/main` (+17) without Tree scope read.  
- [ ] Tag or note `rc-wisewave-integrated-v1.0-local` on resulting SHA.

### 8.3 Future Hosted Preview letter (not authorized now)

- [ ] SHA pinned.  
- [ ] CTRL-P2 named + rollback linked to §5.  
- [ ] Inventory five confirmed OFF in Vercel env (or allow-wire letter completed).  
- [ ] D1/D2 unconditional disclosure acknowledged.  
- [ ] Lumen Preview smoke AC attached.  
- [ ] Aurora quality bar attached.  
- [ ] Abort / rollback owner named.  
- [ ] Provider budget for Preview smoke (if any) capped in writing.

### 8.4 Deploy abort criteria

- Safety high-severity regression  
- Quiet Completion broken EN or ZH  
- Persist mismatch on smoke cells  
- Unexpected inventory flag ON on hosted  
- Prompt override accidentally set (P2 fidelity lost without disclosure)

---

## 9. Known residuals & explicit deferrals

| ID | Residual | Deferral |
|---|---|---|
| **R-A1** | Advice_only hold salvage | **Deferred** — not implemented |
| **R-C4-LIVE-PROMOTE** | Live empty-ack promote unproven | **Deferred** (Founder / Tree) |
| **R-DRIFT-CLARIFY** | One-sample flags-OFF clarify PASS WP | Document; not extinct |
| **R-B4-WP** | Soft “probably” / interpretive S2 | Defer |
| **R-OVER-PRESENCE** | Non-suppress lint | Defer |
| **R-COACH-HOLD** | CS-UNCERTAIN coaching_drift | Defer; CS OFF in first Preview |
| **R-P2-NO-KILL** | Governance | Handled via §5 |
| **R-GATE1 / R-S1** | Gate 1 REVISE; S1 HOLD | Unchanged; out of Gate B-R2 close |
| **R-COMBINED** | S-SAFE / S-SHOWN not re-run on R2 | Do not claim |
| **R-REMOTE-DIVERGE** | Local behind origin/main by 17 | Resolve only under commit letter |

---

## 10. Rollback & failure containment

| Failure | Containment |
|---|---|
| Bad Quiet / D1 / D2 after commit | Revert those modules / route wires; Quiet shown path preserve if possible |
| P2 quality fail | **Prompt revert** (§5); not flag OFF |
| Accidental flag ON local | Unset `ENABLE_*`; restart process |
| Accidental flag ON hosted (after future allow-wire) | Unset allow + unset ENABLE + redeploy |
| Safety / authorship regress | Stop Preview; do not salvage by weakening linter; escalate Tree + Aurora |
| Spend overrun on future live | Abort runner at ceiling; no retry without letter |
| Persist mismatch | Treat as ship blocker; fix or revert before continuing Preview |

**Global kill (inventory):** unset all five ENABLE_* → experiments OFF; P2 and D1/D2 remain until prompt/code revert.

---

## 11. Evidence index (authoritative prior filings)

| Role | Path |
|---|---|
| Founder RC prep decision | (this chat / Founder letter 2026-12-03) |
| Tree release path | `docs/qa/GATE_B_R2_RELEASE_PATH_TREE_2026-12-03.md` |
| Lumen B-R2 scores | `docs/qa/WISEWAVE_GATE_B_R2_INDEPENDENT_PRODUCT_SCORES_LUMEN_2026-12-02.md` |
| Nova B-R2 evidence | `docs/qa/WISEWAVE_GATE_B_R2_FOCUSED_LIVE_RESULTS_PREVIEW_READINESS_ASSESSMENT_v1_NOVA_2026-12-02.md` |
| B-R1 report | `docs/qa/WISEWAVE_GATE_B_R1_TARGETED_REMEDIATION_IMPLEMENTATION_REGRESSION_REPORT_v1_NOVA_2026-12-02.md` |
| Lumen B-R1 eval | `docs/qa/GATE_B_R1_INDEPENDENT_AC_EVAL_LUMEN_2026-12-02.md` |
| B-R plan | `docs/qa/GATE_B_R_TARGETED_REMEDIATION_PLAN_NOVA_2026-12-02.md` |
| Gate B Lumen assessment | `docs/qa/WISEWAVE_GATE_B_FULL_ROUTE_INTEGRATION_QA_RELEASE_CANDIDATE_ASSESSMENT_v1_LUMEN_2026-12-02.md` |
| Gate B config | `docs/qa/GATE_B_LOCAL_INTEGRATION_TEST_CONFIG_NOVA_2026-12-02.md` |
| Gate A delivery | `docs/qa/WISEWAVE_INTEGRATION_GATE_A_BUILD_INTEGRITY_DELIVERY_NOVA_2026-12-02.md` |

---

## 12. Asks for independent review (Founder §5)

### Tree

Review: dependency integrity (WT vs `origin/main` +17), activation safety (force-OFF + proposed allow-wire), rollback feasibility (§5–§10), remaining release risks (A1 deferral, combined stacks, Gate 1 / S1).

### Lumen

Define: independent **Hosted Preview smoke** set and **product acceptance criteria** for the **minimal flags-OFF** scope in §6.3 (Quiet EN/ZH, persist, P2-visible clarify watchpoint policy, D1 continuity-off on quiet, D2 grammar spot-check). Explicit non-goals: P3/Class4/C1/C2/CS hosted claims; A1.

### Acting Aurora

Review: user-visible response quality and category fidelity under P2 always-on + Quiet, with inventory five OFF; call out any category/identity drift risk before Preview auth.

---

## 13. Standing restrictions (unchanged)

No new product changes · No additional Provider usage · No commit or merge · No Hosted Preview or Production deployment · No A1 implementation · Experimental flags and hosted restrictions unchanged · Do not reopen accepted local candidates without a concrete regression finding.

---

## 14. Final recommendation

**NOT READY** for Founder Preview authorization **as an executable next step**.

**Blockers:** B-COMMIT (uncommitted baseline), B-ALLOW-WIRE (if any inventory flag must be ON), B-REVIEW (Tree / Lumen / Aurora on this package).

**Smallest permitted next action:** complete §12 reviews → Founder **AUTHORIZE COMMIT** of frozen RC baseline → Founder **AUTHORIZE HOSTED PREVIEW** for **minimal flags-OFF** scope (§6.3) with P2 disclosure (§5).

Local remediation loop: **CLOSED**. Documentation RC package: **COMPLETE**. Hosted Preview / Production: **HOLD**.

**END — Integrated Release Candidate & Hosted Preview Readiness Package v1.0**
