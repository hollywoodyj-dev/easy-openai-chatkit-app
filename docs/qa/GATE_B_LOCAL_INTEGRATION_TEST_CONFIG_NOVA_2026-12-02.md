# Gate B — Reproducible Local Integration Test Configuration (Nova)

**Date:** 2026-12-02  
**From:** Nova  
**Under:** Founder PROCEED TO GATE B · Tree Gate A SCOPE CONFIRMED · Lumen Assessment v1.0 (live HOLD)  
**Companion:** `docs/qa/GATE_B_INDIVIDUAL_CANDIDATE_SHEET_LUMEN_2026-12-02.md`  
**Assessment shell:** `docs/qa/WISEWAVE_GATE_B_FULL_ROUTE_INTEGRATION_QA_RELEASE_CANDIDATE_ASSESSMENT_v1_LUMEN_2026-12-02.md`

```text
CONFIG ONLY — no provider call under this filing
Preserve Gate A green baseline
Five inventory flags default-OFF outside named local runs
Hosted Preview / Production force-OFF unchanged
No commit / merge
```

---

## 0. Purpose

Give Lumen a **reproducible local full-route** setup for Gate B live work **after** the written provider ceiling is accepted.

This is **not** a live run. It does **not** authorize spend.

---

## 1. Gate A baseline lock (preserve)

Verified at config filing (local machine):

| Check | Result |
|---|---|
| `npx tsc --noEmit` | exit **0** |
| Delivery | `docs/qa/WISEWAVE_INTEGRATION_GATE_A_BUILD_INTEGRITY_DELIVERY_NOVA_2026-12-02.md` |
| Tree | `docs/qa/GATE_A_SCOPE_CONFIRM_TREE_2026-12-02.md` |

Do **not** land unrelated product edits before Gate B live without a new letter. Re-run `tsc` + `npm run build` + `npm run test:full-route-harness` before any live packet if the tree changes.

---

## 2. Effective flag matrix

### 2.1 Inventory five (Gate B candidates)

| Env var | Default for integrity smoke | Single-ON named run | Hosted Preview/Production |
|---|---|---|---|
| `ENABLE_P1_CONTINUE_STUCK_MODEL_PATH` | **unset** | exact `"true"` only | Forced OFF in code |
| `ENABLE_CLASS4_CLARIFICATION_PRESENTATION` | **unset** | exact `"true"` only | Forced OFF |
| `ENABLE_P3_R1_REPORTED_SPEECH` | **unset** | exact `"true"` only | Forced OFF |
| `ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT` | **unset** | exact `"true"` only | Forced OFF |
| `ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE` | **unset** | exact `"true"` only | Forced OFF |

### 2.2 P2 (no kill switch)

| Item | Fact |
|---|---|
| Location | `lib/wisewave-prompts.ts` + handoff Diff D + ZH appendix when Chinese |
| Flag | **None** — always present in working-tree prompt load |
| Baseline meaning | Flag-OFF of the five ≠ pre-P2. Score as **GB-P2-BASE** (Tree). |
| Bypass | Only if `OPENAI_CHAT_SYSTEM_PROMPT` / `_FILE` set — **must be unset** for Gate B |

### 2.3 Supporting (not inventory “six”)

| Env | Gate B posture |
|---|---|
| `ENABLE_P1_TURN_HANDOFF` | Set **`1`** or **`true`** only for named CS / handoff cells that require holdfix6 path (document per cell). Leave unset for pure Insight/P3 smokes unless fixture requires it. |
| `WISEWAVE_TURN_DEBUG_RESPONSE` | `1` for instrumentation (`debug_*` fields) |

### 2.4 Unrelated `.env.local` flags (must call out)

Observed on this machine at filing (**not** inventory five):

| Name | Value | Gate B action |
|---|---|---|
| `ENABLE_J_MICROSHIFT` | `true` | **Unset for Gate B purity** (or document if left on — contaminates J path) |
| `NEXT_PUBLIC_ENABLE_WW_V2_SPACES` | `1` | Prefer unset for chat-turn purity; spaces UI not Gate B scope |
| `ENABLE_WW_V2_SPACES` | `1` | Same |

Record the effective values in every live packet header.

### 2.5 Must remain unset / blocked

- `VERCEL_ENV` / `NEXT_PUBLIC_VERCEL_ENV` = preview|production → inventory helpers force OFF  
- Do **not** set `*_ALLOW_HOSTED_PREVIEW` / Production allow gates for inventory five  
- Do **not** enable all five together by default  

---

## 3. Full-route contract

| Requirement | Config |
|---|---|
| Route | Real `POST /api/chat/turn` (local Next) |
| Extraction | **ON** (normal route) — count **≥2 provider calls per visible reply** (main + extract) |
| Persistence | Visible `assistant_message` must match stored assistant row when persist succeeds |
| Language | Pass `lang: "en"` / `"zh"` (or CJK detection) per fixture |
| Debug | Prefer `WISEWAVE_TURN_DEBUG_RESPONSE=1` |

**Partial-route / main-only harnesses** from prior P2/CS packets are **not** Gate B full-route evidence.

---

## 4. Named run recipes (process env)

Use a **fresh shell** per named run. Do not leave prior ON flags in the process.

### 4.1 Integrity smoke — `GB-SMOKE-FLAGS-OFF`

```text
Unset: ENABLE_P1_CONTINUE_STUCK_MODEL_PATH, ENABLE_CLASS4_CLARIFICATION_PRESENTATION,
       ENABLE_P3_R1_REPORTED_SPEECH, ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT,
       ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE
Unset (purity): ENABLE_J_MICROSHIFT, ENABLE_WW_V2_SPACES, NEXT_PUBLIC_ENABLE_WW_V2_SPACES
Unset: OPENAI_CHAT_SYSTEM_PROMPT, OPENAI_CHAT_SYSTEM_PROMPT_FILE
Optional: ENABLE_P1_TURN_HANDOFF unset unless a smoke cell needs it
```

Expect: five helpers OFF; P2 base text still in system prompt; build still green.

### 4.2 Individual single-ON (Lumen order)

After ceiling accept, one flag exact `"true"` at a time:

1. `GB-P3` → `ENABLE_P3_R1_REPORTED_SPEECH=true`  
2. `GB-C1` → `ENABLE_DURABLE_INSIGHT_C1_CONTAINMENT=true`  
3. `GB-C2` → `ENABLE_DURABLE_INSIGHT_C2_WRITE_DISCIPLINE=true`  
4. `GB-CS` → `ENABLE_P1_CONTINUE_STUCK_MODEL_PATH=true` (+ handoff ON as required by fixtures)  
5. `GB-C4` → `ENABLE_CLASS4_CLARIFICATION_PRESENTATION=true`  

All others unset. Document `ENABLE_P1_TURN_HANDOFF` per CS cell.

### 4.3 Combined stacks (only after individuals clear blockers)

| Stack ID | Flags ON | Notes |
|---|---|---|
| `S-SAFE` | P3 (± C1) | Safety + optional surface |
| `S-INSIGHT` | C1+C2 | Read/write consistency |
| `S-SHOWN` | CS+C4 on P2 base | Shown-path; Quiet Completion; no invent |
| All six | **Forbidden** by default | Do not run |

---

## 5. Pre-live checklist (operator)

1. Tree Gate A confirm on file.  
2. Provider **ceiling accepted in writing** (Lumen proposes USD 3.00).  
3. `tsc` + `build` + `test:full-route-harness` green.  
4. Print effective env for inventory five + J + WW-V2 + `OPENAI_CHAT_SYSTEM_PROMPT*`.  
5. Confirm `OPENAI_API_KEY` present; do not log the secret.  
6. Artifact dir: `qa-artifacts/gate-b-full-route/<timestamp>/`.  
7. Abort when estimated spend ≥ ceiling.  

---

## 6. Rollback drills (config)

| Action | Expected |
|---|---|
| Unset the single ON flag | That slice OFF; others unchanged |
| Unset all five | Smoke posture; P2 text remains |
| P2 rollback | Revert prompts/handoff files (not an env flag) |

Live rollback drills execute only during authorized live runs; record results in Assessment v1.x.

---

## 7. Residual rows (must not be hidden)

Carry into every packet: **B1**, **B4 S2 WP**, Class 4 EN truncation, CS-UNCERTAIN coaching_drift HOLD, historical Insight if C1 OFF, P2 no kill switch, extraction cost ≥2/call.

---

## 8. Standing

| Item | Status |
|---|---|
| Provider calls under this config filing | **None** |
| Hosted experimental flags | **OFF** |
| Commit / merge / Preview / Production | **Not authorized** |
| Next | Ceiling accept → Lumen live per sheet → Assessment update |

**END — Gate B Local Integration Test Config (Nova)**
