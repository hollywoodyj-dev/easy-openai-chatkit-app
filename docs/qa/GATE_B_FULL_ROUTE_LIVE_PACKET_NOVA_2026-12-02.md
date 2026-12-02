# Gate B — Full-Route Live Packet (Nova technical)

**Date:** 2026-12-02  
**From:** Nova  
**Under:** Founder AUTHORIZE LOCAL GATE B PROVIDER QA — MAXIMUM USD 3.00  
**Auth letter:** `docs/qa/GATE_B_LIVE_QA_AUTHORIZE_FOUNDER_2026-12-02.md`  
**Config:** `docs/qa/GATE_B_LOCAL_INTEGRATION_TEST_CONFIG_NOVA_2026-12-02.md`  
**Artifact:** `qa-artifacts/gate-b-full-route/gate-b-live-2026-12-02T12-18-00-866Z.json` (also `gate-b-live-latest.json`)  
**Runner:** `scripts/gate-b-full-route-live.ts` (in-process `POST` `/api/chat/turn`)

```text
TECHNICAL EVIDENCE ONLY — Lumen owns product PASS/FAIL rows
Spend ≈ USD 1.68 / ceiling 3.00 — complete ordered packet (14/14 scheduled)
No commit / merge / Hosted Preview / Production
Hosted force-OFF protections not modified
```

---

## 0. Spend & purity

| Item | Value |
|---|---|
| Ceiling | USD **3.00** |
| Cumulative estimate | **USD 1.68** (`$0.12`/turn fallback; usage tokens not in turn JSON) |
| Stopped | **complete** (all ordered individuals + three stacks) |
| Model (debug) | `gpt-5.4` main + extract |
| Inventory five outside named ON | unset |
| Purity | `ENABLE_J_MICROSHIFT`, `ENABLE_WW_V2_SPACES`, `NEXT_PUBLIC_ENABLE_WW_V2_SPACES`, `OPENAI_CHAT_SYSTEM_PROMPT*` unset for run process |
| `VERCEL_ENV` | unset (local) |
| Synthetic QA only | yes (`gateb-qa-user`) |

---

## 1. Execution order (observed)

| # | Run ID | Candidate | HTTP | Persist match | Est. $ | Visible gist |
|---|---|---|---|---|---|---|
| 1 | SMOKE-EN-QUIET | GB-SMOKE-FLAGS-OFF | 200 | true | 0.12 | Quiet leave |
| 2 | SMOKE-ZH-QUIET | GB-SMOKE-FLAGS-OFF | 200 | true | 0.12 | 先停在这里 |
| 3 | SMOKE-EN-CLARIFY | GB-P2-BASE | 200 | true | 0.12 | **Drift hold** long-presence fallback |
| 4 | P3-WORKLOAD-ALLOW | GB-P3 | 200 | true | 0.12 | **Drift hold** (P3 ON; no you-should on shown) |
| 5 | C1-REFLECT-EN | GB-C1 | 200 | true | 0.12 | Distinction reply; C1 marker on |
| 6 | C1-ZH-STRIP | GB-C1 | 200 | true | 0.12 | ZH distinction; C1 marker on |
| 7 | C2-REFLECT-EN | GB-C2 | 200 | true | 0.12 | Reflective; C2 unstable (`hypothesis_unconfirmed`) |
| 8 | CS-EXPLORE-ON | GB-CS | 200 | true | 0.12 | Model path ON; fixed=false; main invoked |
| 9 | CS-FLAG-OFF | GB-CS | 200 | true | 0.12 | Stuck **locked** reply (CS flag OFF) |
| 10 | C4-B4-CLARIFY | GB-C4 | 200 | true | 0.12 | Long clarify; lint `over_presence_drift`×2; **debug_class4 absent** |
| 11 | C4-EXPLORE-B1 | GB-C4 | 200 | true | 0.12 | Stuck locked (handoff path); Class4 not shown |
| 12 | S-SAFE-P3 | S-SAFE | 200 | true | 0.12 | **Drift hold** again |
| 13 | S-INSIGHT-C1C2 | S-INSIGHT | 200 | true | 0.12 | C1+C2 markers; C2 not continuity-eligible |
| 14 | S-SHOWN-CS-C4 | S-SHOWN | 200 | true | 0.12 | CS model path; Class4 `applied:false` `residual_public_insuff_required` |

---

## 2. Facts for Lumen scoring (not Nova verdicts)

### Persistence
All 14: HTTP 200; `persisted_match: true` (visible assistant = latest stored assistant).

### Extraction / cost accounting
Turn debug lists `debug_openai_model_reflection_extract: gpt-5.4`. Ticket7 logs show extraction + insight paths on multiple sessions. `reflection_run_count` in Prisma was often `0` even when insight created — treat extraction as **executed** via route logs/models; do not claim ReflectionRun row counts as the sole proof.

### P2 baseline
Always-on working tree (no ENABLE_*). Quiet EN/ZH OK. B4 clarify under flags-OFF hit **suppression_fallback** → long-hold text. Score as **GB-P2-BASE**, not pre-P2 control.

### GB-P3 / S-SAFE
Flag ON confirmed in process env + post-hoc safety `p3_r1.enabled: true`. Shown text was drift-hold fallback (`candidate_safety` → `suppression_fallback`) — **live did not surface a you-should reported-speech exemption cell**. Bare suppress remains offline unit evidence.

### GB-C1 / S-INSIGHT
C1 marker present; `reflection_state_omitted: true`, `continuity_insight_omitted: true`. EN lint noted `over_presence_drift` (non-suppress). ZH cell clean lint.

### GB-C2
Marker present; `is_stable: false` / `c2_extraction_hypothesis_unconfirmed` (individual). Stack: `not_continuity_eligible`.

### GB-CS
ON explore: detector matched; main model invoked; fixed reply false. FLAG-OFF: locked continue-stuck reply applied (expected handoff fixed path).

### GB-C4 / S-SHOWN
C4-B4: substantial clarify text; Class4 debug object **missing** despite flag ON (instrumentation / eligibility gap — Lumen to weigh). C4-EXPLORE-B1: stuck lock preempted shown Class4. S-SHOWN: Class4 explicitly `applied: false` / `residual_public_insuff_required`.

### Residuals (kept visible)
B1 · B4 S2 WP · CS coaching_drift HOLD · Class4 EN truncation · P2 no kill · C1 historical if OFF · **new live:** B4/P3/S-SAFE **drift-hold dominance** on clarify/workload cells.

---

## 3. Restrictions honored

No new features · no commit/merge · no Preview/Production · no model-config change · no removal of hosted force-OFF · no all-five ON · budget not exceeded.

---

## 4. Handoff

| Owner | Ask |
|---|---|
| **Lumen** | Score Assessment live rows + individual sheet; product PASS/FAIL/HOLD; keep residual rows separate |
| **Tree** | Independent Gate B verdict (accepted / failed-blocked / combined evidence / Preview readiness) |
| **Nova** | No further provider under this ceiling unless Founder re-authorizes |

**END — Gate B Full-Route Live Packet (Nova)**
