# WISEWAVE — Gate B-R1 Targeted Remediation · Implementation & Regression Report v1.0

**Date:** 2026-12-02  
**From:** Nova  
**Under:** Founder AUTHORIZE NARROW LOCAL REMEDIATION · Tree B-R scope confirm · Lumen AC lock  
**Tree:** `docs/qa/GATE_B_VERDICT_AND_BR_SCOPE_TREE_2026-12-02.md`  
**AC:** `docs/qa/GATE_B_R_ACCEPTANCE_CRITERIA_LOCK_LUMEN_2026-12-02.md`  

```text
IMPLEMENTATION COMPLETE (narrow slice)
Lumen: ACCEPT LOCAL NARROW (2026-12-02) — one Class4 test REVISE closed
No provider calls · No A1 · No safety-rule weaken · No commit / Preview / Production
Flags remain default-OFF outside named local checks
```

---

## 0. Scope executed

| ID | Status | Behavior change? |
|---|---|---|
| **BR-A0** | Done | Instrumentation only (`debug_pre_persist_suppress`) |
| **BR-B1** | Done | Debug only (`not_entered` when flag ON) |
| **BR-D2** | Done | Continuity text grammar map (closed pairs) |
| **BR-D1** | Done | Quiet user → `isContinuityEligible = false` (shown quiet unchanged) |
| **BR-B2** | Done | Deterministic Class4 entry tests |
| **BR-C1** | Done | Deterministic P3 allow/bare/flag-OFF tests |
| **BR-A1** | **Not implemented** (Tree + Founder) | — |
| **BR-C2** | Residual visible; no coaching-rule change | — |

---

## 1. Exact fixes

### BR-A0 — Diagnostic instrumentation
- **New:** `lib/wisewave-pre-persist-suppress-diagnostics.ts`  
- **Wire:** `app/api/chat/turn/route.ts` pre-persist suppress path → response `debug_pre_persist_suppress`  
- **Fields:** `suppressed`, `branch` (`suppression_fallback` \| `local_salvage` \| `continue_stuck`), `candidate_len`, `candidate_sha256`, `violation_types`, `violation_severities`  
- **Not stored:** raw candidate text  
- **Safety decision:** unchanged  
- **Runner:** `scripts/gate-b-full-route-live.ts` now records `pre_persist_suppress` + `drift_violations` for future packets (no call this letter)

### BR-B1 — Class 4 diagnostic completeness
- **File:** `lib/wisewave-class4-clarification-presentation.ts`  
- Flag ON + Branch D not qualified → `applied:false`, `reason:"not_entered"` (was `trace: null`)  
- Visible settle/path unchanged; flag OFF still `trace: null`

### BR-D2 — Continuity grammar
- **New:** `lib/wisewave-continuity-grammar.ts` (`repairYouPronounAgreement`)  
- Applied in `fallbackContinuityReminder` after `the user` → `you`  
- Closed map: benefits/faces/feels/needs/remains/keeps  

### BR-D1 — Quiet Insight eligibility
- **New:** `lib/wisewave-quiet-completion-insight.ts` (`isQuietCompletionUserMessage`)  
- Ticket-4 insight create: quiet user → force `isContinuityEligible = false`  
- Quiet **shown** reply path untouched  

### BR-B2 / BR-C1 — Tests only
- Class4: `not_entered` + empty-ack promote (`lib/wisewave-class4-clarification-presentation.test.ts`)  
- P3: named ALLOW / BARE / FLAG-OFF (`lib/wisewave-p3-r1-reported-speech.test.ts`)  
- No P3 engine / public ack detector changes  

---

## 2. Regression results

| Check | Result |
|---|---|
| Focused BR suites (A0/B1/D1/D2/C1/Class4) | **PASS** |
| `lib/wisewave-durable-insight-c1.test.ts` | **PASS** |
| `lib/wisewave-durable-insight-c2.test.ts` | **PASS** |
| `lib/wisewave-p1-continue-stuck-model-path.test.ts` | **PASS** |
| `npx tsc --noEmit` | **exit 0** |
| `npm run test:full-route-harness` | **PASS** (2 tests) |
| `npm run build` | **PASS** (compiled successfully) |
| Provider calls this letter | **0** |

---

## 3. Retained product behaviors

Quiet Completion shown · C1 · C2 · Continue-Stuck path + OFF rollback · S-INSIGHT contracts · S1 purpose/safety · canonical persistence · hosted force-OFF · five inventory flags default-OFF · safety high-severity table unchanged.

---

## 4. Unresolved findings (still visible)

| ID | Note |
|---|---|
| **BR-A1** | Waiting A0 live/hold classification proving advice_only; not coded |
| **R-DRIFT-HOLD-LIVE** | Clarify/P3 hold dominance — needs A0 evidence on next authorized packet |
| **BR-C2** | CS-UNCERTAIN coaching_drift residual — Tree: no coaching-rule change |
| **P3 live exemption** | Deterministic C1 PASS; live surface still unproven (no provider) |
| **Class4 live apply** | B2 deterministic PASS; live B4 was `not_entered` (honest) |
| **P2 no kill** | Governance residual |

---

## 5. Smallest required revalidation packet (Lumen)

Offline / deterministic (no provider under this letter):

1. A0 unit: hold diagnostics has types + hash/len; JSON has no raw candidate.  
2. B1: flag ON + contentful first → `not_entered`; empty-ack → `promoted_m202_unit`.  
3. D2: `you benefits` → `you benefit`.  
4. D1: quiet user detector true on SMOKE quiet shapes; false on reflective B4.  
5. C1: ALLOW / BARE / FLAG-OFF trio.  
6. Preserve: CS path suite + C1/C2 suites + full-route harness (already green).

Optional later (separate Founder budget): Gate B smoke quiet + one hold clarify cell to confirm `debug_pre_persist_suppress` on live route.

---

## 6. Behavior-change classification

| Change | Class |
|---|---|
| A0 / B1 | Instrumentation / debug only |
| D2 | Continuity text surface (grammar) |
| D1 | Insight eligibility metadata (not visible Quiet reply) |
| B2 / C1 | Tests only |

---

## 7. Reversal instructions

| Slice | Revert |
|---|---|
| A0 | Remove diagnostics module + route emit + runner fields |
| B1 | Restore final Branch D `trace: null` when not entered |
| D2 | Remove `repairYouPronounAgreement` call / module |
| D1 | Remove quiet eligibility force + module |
| Tests | Revert test file additions |

---

## 8. Lumen independent score + test REVISE

- Eval: `docs/qa/GATE_B_R1_INDEPENDENT_AC_EVAL_LUMEN_2026-12-02.md` → **ACCEPT LOCAL NARROW**  
- Follow-up: Class4 assertion split — B4-like opener → `residual_public_insuff_required`; VALID-SHORT → `not_entered`. **No Branch D product change.**  
- Re-ran `wisewave-class4-clarification-presentation.test.ts` after amend.

## 9. Standing

No commit / merge / Hosted Preview / Production under this report. Preview remains HOLD.

**END — Gate B-R1 Implementation & Regression Report v1.0**
