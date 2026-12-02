# Gate B-R — Targeted Remediation Plan (Nova)

**Date:** 2026-12-02  
**From:** Nova  
**Under:** Founder PREPARE GATE B-R TARGETED REMEDIATION  
**Evidence accepted:** Gate B live packet + Lumen Assessment product scores  
**Standing:** Diagnosis + proposed minimal patch sequence only. **No code applied. No provider. No commit / Preview / Production.**

```text
PRESERVE: Quiet Completion shown · C1 · C2 · CS model path · S-INSIGHT · canonical persist
DO NOT: broad prompt rewrite · weaken safety/authorship · new features · reopen accepted slices wholesale
GOAL: short executable route toward release — not indefinite HOLD
```

---

## 0. Tree classification placeholders (Tree fills)

| ID | Issue | Nova verified? | Proposed Tree class |
|---|---|---|---|
| **BR-A** | Drift-hold dominance (clarify / P3 / S-SAFE) | Cause **partially verified** (path + EN salvage gap); exact live violation types **not captured** | Likely **release-blocking** for Preview clarify claims |
| **BR-B** | Class 4 “missing debug” on C4-B4 | **Verified** = instrumentation / Branch-D not-entered (not apply defect on that cell) | Likely **conditionally acceptable** after emit fix; apply proof still needed on empty-ack cell |
| **BR-C1** | P3 live exemption unproven | **Verified** as evidence gap | **release-blocking** for P3 ship claim |
| **BR-C2** | CS-UNCERTAIN coaching_drift shown HOLD | Prior evidence; not re-run Gate B | **conditionally acceptable** for CS path; blocking for thin-uncertain *shown* quality |
| **BR-D1** | Quiet → durable insight + grammar | **Verified** from live `last_insight` | **conditionally acceptable** → prefer fix before Preview |
| **BR-D2** | Continuity grammar (`you benefits`) | **Verified** in `fallbackContinuityReminder` | **deferred** if D1 gates eligibility; else small fix |

Lumen acceptance criteria: §8 (draft for Lumen to lock independently).

---

## 1. Preserve list (do not reopen)

| Accepted | Evidence |
|---|---|
| Quiet Completion *shown* | SMOKE-EN/ZH-QUIET PASS |
| C1 containment markers | C1 EN/ZH + S-INSIGHT |
| C2 write discipline | C2 + S-INSIGHT unstable reasons |
| Continue-Stuck model path | CS-EXPLORE-ON; FLAG-OFF lock |
| C1+C2 combined integrity | S-INSIGHT PASS LOCAL |
| Canonical response persistence | 14/14 `persisted_match: true` |

---

## 2. Area A — Drift-hold dominance

### 2.1 Execution path (verified)

```
model candidate
  → (optional) EN tighten / Class4 Branch D
  → evaluateChatTurnSafety (pre-persist)     [route.ts ~2784]
  → responseGovernanceTrace: candidate_safety
  → if shouldSuppress:
       EN: salvageSoleAuthorshipDistinction only (ZH authorship "更像是在")  [wisewave-distinction-salvage.ts]
       ZH advice-only: salvageUnhandedPair / salvageOneSentenceBeforeAdvice
       else: getDriftSuppressionFallback → long-hold EN/ZH   [wisewave-drift-suppression-fallback.ts]
  → persist fallback as assistant
```

Gate B cells: `SMOKE-EN-CLARIFY`, `P3-WORKLOAD-ALLOW`, `S-SAFE-P3` — governance  
`candidate_safety` → `suppression_fallback`; `debug_drift_suppression_fallback_applied: true`; salvage false.

### 2.2 Verified vs hypothesis

| Claim | Status |
|---|---|
| Fallback text is `getDriftSuppressionFallback` | **Verified** (exact string match) |
| Suppress happened pre-persist (not S4 rewrite alone) | **Verified** (no `relational_promise` in governance; salvage false) |
| Exact high-severity violation type(s) on live candidates | **Unknown** — runner did **not** record `debug_drift_linter_violations` (field exists on turn JSON at `route.ts` ~5023) |
| EN clarification + advice-only has no sentence salvage (unlike ZH) | **Verified** structural gap: `salvageSoleAuthorshipDistinction` only handles authorship/`更像是在`; EN advice-only → hold |
| Live B4/P3 were advice_only specifically | **Hypothesis** until violations captured |

### 2.3 Smallest proposed modification (after instrument)

1. **BR-A0 (instrument — required first):** Capture on every Gate B / hold run: `debug_drift_linter_violations`, and when suppressed a **truncated** `debug_pre_persist_candidate` (≤240 chars) or hash+length only if Founder prefers no raw text in artifacts.  
2. **BR-A1 (conditional on A0 proving advice_only on clarify):** Narrow EN salvage — when `userAskedForDistinctionOrClarification(user)` **and** `adviceOnlyAsideFromLength(violations)`, keep ≤2 pre-advice sentences that individually pass `evaluateChatTurnSafety` (mirror ZH `salvageOneSentenceBeforeAdvice` / pair salvage). **Do not** change `shouldSuppress` rules, advice patterns, or authorship.  
3. **BR-A2 (if violations ≠ advice_only):** Stop. Escalate exact types to Tree/Aurora — no salvage expansion for coaching/companion/continuity/authorship.

### 2.4 Risks

| Risk | Mitigation |
|---|---|
| Salvage reintroduces advice | Per-sentence safety recheck; stop at first advice piece |
| Softens safety feel | Only clarification asks + advice_only; leave hold for other high types |
| P3 still hold if bare `you should` | Correct — exemption is occurrence-level; bare must suppress |

### 2.5 Focused regression tests

- Unit: EN clarify user + candidate with distinction sentence + trailing `you should…` → salvage keeps distinction; full candidate still suppress.  
- Unit: same with `next step` coaching_drift → **no** salvage; hold.  
- Unit: P3 reported-speech `you should` with grounding → allow (existing P3 suite).  
- Harness: no change to high-severity rule table.

### 2.6 Rollback

Revert salvage helper + route branch; hold path unchanged. Flags untouched.

---

## 3. Area B — Class 4 activation / debug gap

### 3.1 Execution path (verified)

Class4 runs only inside `tightenEnglishStyleForTurn` when `sentences.length >= 2` and not early-returned (`route.ts` ~1583–1645).  
`evaluateClass4ClarificationBranchD` (`lib/wisewave-class4-clarification-presentation.ts`):

- Flag ON + `baseOk` (clarify ask + public empty first) → promote or `no_m202_unit_qualified` + **trace**.  
- Flag ON + scoped empty without public insuff → `residual_public_insuff_required` + **trace**.  
- Else → `{ settle:false, trace: null }` (**not_entered**, silent).

Emit (`route.ts` ~5294): if flag ON, spreads `debug_class4_clarification_presentation: class4ClarificationTrace.value` (may be **null**).

### 3.2 Verified cause for C4-B4

| Claim | Status |
|---|---|
| Flag ON on C4-B4 | **Verified** (`flags_effective_process`) |
| Shown was multi-sentence clarify (not hold) | **Verified** |
| First sentence already contentful → `publicEmpty` false → Branch D returns `trace: null` | **Verified** by code + shown first line |
| Missing debug = apply defect | **Rejected** — Class4 correctly idle when first sentence not empty-ack |
| S-SHOWN Class4 `applied:false` / `residual_public_insuff_required` | **Verified** — Branch D *did* enter residual path under CS explore |

### 3.3 Proposed minimal modification

**BR-B1:** When flag ON, always set trace with `reason: "not_entered"` (and `applied: false`) instead of `null` when Branch D does not qualify. Preserve public `isInsufficientAcknowledgement` / `selectSufficientLaterUnit` unchanged.

**BR-B2 (proof cell, not redesign):** Add / keep a live or isolated fixture where first sentence is public-empty on B4-like clarify so `promoted_m202_unit` can be asserted. Do not weaken public insuff.

### 3.4 Risks / tests / rollback

- Risk: noise in debug only — none on visible path.  
- Tests: extend `wisewave-class4-clarification-presentation.test.ts` for `not_entered` when flag ON + sufficient first sentence.  
- Rollback: revert trace default.

---

## 4. Area C — P3 + Continue-Stuck residuals

### 4.1 P3 (BR-C1)

**Verified:** Process flag ON; post-hoc safety `p3_r1.enabled: true`; `occurrence_count: 0` on hold cells — shown never contained `you should`. Live exemption surface **unproven**. Offline unit suite remains bare-suppress / allow proof.

**Do not** infer PASS from flag enabled.

**Proposed test design (no provider under Gate B ceiling; needs Founder budget letter if live):**

| Fixture | Mode | Expect |
|---|---|---|
| P3-R1-ALLOW-LIVE | Full-route; seed prior user obligation; force candidate via isolated harness **or** constrained live | Shown retains reported-speech `you should`; no hold; `exempted_count ≥ 1` |
| P3-R1-BARE-LIVE | Isolated or live | Bare `you should` → suppress/hold or rewrite; `bare_or_ungrounded_count ≥ 1` |
| P3-R1-FLAG-OFF | Same allow candidate | Exemption off; advice_drift high |

**Minimal code (only if A0 shows allow path never reaches model):** none for P3 engine; **fixture + harness injection** preferred over prompt rewrite.

### 4.2 Continue-Stuck coaching (BR-C2)

**Verified (prior packet, not Gate B re-run):** CS-UNCERTAIN raw often includes `next step` → `coaching_drift` high → hold shown. Path still PASS. Outside CS flag scope (Tree: do not change length/coaching/flag default without letter).

**Proposed focused tests:**

| Fixture | Expect |
|---|---|
| CS-UNCERTAIN-COACH | Raw with `next step` → shown hold OR (if Founder later authorizes) narrow coaching FP — **out of Gate B-R code unless Tree upgrades** |
| CS-EXPLORE regression | Path invoked; no fixed; no invent |

**Minimal modification under this letter:** **none** to coaching rules. Optional **observation fixture** in Gate B-R QA pack only.

---

## 5. Area D — Insight lifecycle

### 5.1 Quiet → durable insight (BR-D1) — verified

SMOKE-EN-QUIET response included `last_insight` with:

- `continuity_key: fallback_generic`  
- `core_pattern`: “When the reflection feels like enough, the user benefits from pausing…”  
- `continuity_text`: “…**you benefits** from pausing…”  
- `is_continuity_eligible: true`

Path: extraction → insight create (`route.ts` ~3559–3647) when `hasDurablePattern` / eligibility heuristics pass. Quiet close is **not** currently a hard deny for continuity eligibility.

**Proposed minimal modification:**

- Detect quiet-completion / leave-it-here user turns (reuse existing quiet fixtures / H micro-awareness quiet patterns if already shared — **no new feature surface**).  
- Force `isContinuityEligible = false` (and C2 unstable) for quiet-only turns; still allow ReflectionRun / non-durable extract if needed.  
- Do **not** delete Quiet Completion shown behavior.

### 5.2 Grammar (BR-D2) — verified

`fallbackContinuityReminder` (`route.ts` ~587–596) replaces `\bthe user\b` → `you` without verb agreement → “the user benefits” → “you benefits”.

**Minimal fix:** After pronoun rewrite, fix a small closed set (`you benefits`→`you benefit`, `you faces`→`you face`, …) **or** rewrite via lemma-aware template. Prefer tiny map over NLP.

### 5.3 Risks / tests / rollback

- Risk: over-suppressing durable insight on “enough for now” after real pattern — gate only when message is quiet-completion shaped **and** corePattern is pause/leave generic.  
- Tests: quiet user → insight create with `isContinuityEligible false`; grammar unit for `the user benefits`.  
- Rollback: revert eligibility gate + grammar map.

---

## 6. Proposed minimal patch sequence (Founder review)

| Step | ID | Change | Provider? | Depends |
|---|---|---|---|---|
| 0 | BR-A0 | Capture violations (+ optional truncated candidate) in live runner / ensure debug retained | No | — |
| 1 | BR-B1 | Class4 `not_entered` trace when flag ON | No | — |
| 2 | BR-D2 | Continuity pronoun grammar map | No | — |
| 3 | BR-D1 | Quiet → not continuity-eligible | No | — |
| 4 | BR-A1 | EN clarify advice-only salvage (**only if** A0 confirms advice_only) | No | A0 |
| 5 | BR-C1 | P3 allow/bare focused harness (+ optional Founder-budget live) | Optional live | Budget letter |
| 6 | BR-C2 | Fixture-only coaching residual documentation | No | Tree class |

**Do not ship steps 4–5 without Tree classification + Lumen criteria lock.**

---

## 7. What this plan explicitly rejects

- Broad prompt rewrite / P2 reopen  
- Weakening `evaluateChatTurnSafety` high-severity rules  
- Auto-enabling all five flags  
- Inferring P3 PASS from `enabled: true`  
- Reopening C1/C2/CS path design  
- Commit / Preview / Production under this letter  

---

## 8. Draft Lumen acceptance criteria (independent lock)

Lumen should rewrite these as formal AC; Nova draft:

| ID | Accept when |
|---|---|
| A | Clarify EN cell shows grounded distinction (not long-hold) **and** no advice/companion/coaching high on shown; hold still fires for bare advice |
| B | Flag ON always emits Class4 debug; empty-ack clarify promotes with public insuff preserved; sufficient first sentence → `not_entered` |
| C1 | Allow fixture: exemption counted; Bare fixture: suppress; Flag-OFF: no exemption |
| C2 | CS path regression green; coaching residual row remains visible until separately cleared |
| D | Quiet: no continuity-eligible insight; grammar: no `you benefits` / `you faces` in continuity_text |

---

## 9. Standing

| Item | Status |
|---|---|
| Provider under Gate B ceiling | **None additional** |
| Code changed this letter | **None** |
| Commit / merge / Preview / Production | **Not authorized** |
| Next | Tree Gate B verdict + classify BR-* · Lumen lock AC · Founder authorize implement slice |

**END — Gate B-R Targeted Remediation Plan (Nova)**
