# WISEWAVE — RC Commit Manifest & Remote Divergence Review v1.0

**Date:** 2026-12-03  
**From:** Nova  
**To:** Founder / Tree / Lumen / Acting Aurora  
**Under:** Founder Decision — RC Commit Readiness & Source Integrity Review (2026-12-03)

```text
DOCUMENTATION ONLY — COMMIT PREPARATION
No product code modification
No git add -A · No commit · No merge/rebase/pull/push · No deploy
No provider · No Preview / Production activation
A1 deferred · Inventory five remain default OFF / hosted force-OFF
```

**Preview scope (Founder §5):** Quiet EN/ZH · P2 always-on · BR-D1 · BR-D2 · BR-A0 · canonical persist.  
**Out of Preview claims:** P3 · Class4 · C1 · C2 · CS hosted activation · A1.

---

## 0. Executive answers (Tree-facing)

| Question | Nova answer |
|---|---|
| Can a **self-contained RC commit** be created **without** integrating the 17 remote commits? | **YES** — path-named commit(s) atop local `HEAD`, **not** a whole-tree commit, **not** a pull/rebase onto `origin/main` |
| Do any of the 17 remote commits **block** Quiet/P2/D1/D2/A0 behavior? | **No functional dependency** for that scope. They mainly add **other** Preview/Production allow gates (holdfix6, S1/S2/S5, S4) and related docs/code |
| Is the dirty tree (≈1245 porcelain paths) the candidate? | **NO** — only the **named path sets** below. Site/mobile/S4 harvest/misc docs are **excluded** |
| Hard overlap to face later? | **`app/api/chat/turn/route.ts`** (local WT vs origin **+271/−11**) and **`lib/wisewave-p1-turn-handoff.ts`** (absent on `HEAD`; present on origin; local untracked **≠** origin by ~39 lines) |
| Proposed integration strategy (Nova → Tree decides) | **Strategy A (recommended):** freeze RC SHA on current `HEAD` + named paths; deploy Preview **from that SHA/branch**. Defer remote integration to a **separate** Founder letter. **Do not** treat the 17 as automatically accepted |

**Nova readiness for Founder AUTHORIZE RC COMMIT:** **PREP COMPLETE — awaiting Tree source-integrity decision + Lumen coverage confirm + Aurora quality note.**  
This filing does **not** request commit execution.

---

## 1. Git posture (inspection only)

| Item | Value |
|---|---|
| Branch | `main` |
| Local `HEAD` | `32f00807621c17657b2ae03e0d8d54a4c48c4616` |
| `origin/main` | `45c76dff78373016dcf6d3517da05e97c2a220ea` |
| Divergence | Local **behind 17** commits; **no** fetch/pull performed under this letter |
| Dirty paths | **≈1245** `git status --porcelain` lines |
| Secrets | Do **not** stage `.env`, `.env.local`, credentials, local DBs |

### 1.1 The 17 remote commits (subjects only — not accepted)

```text
120bfd0 docs(s4): record independent B26 hold evidence
ea249c9 feat(p1): freeze holdfix6 for Tree-authorized Preview smoke
01c93d8 fix(p1): cast turn metadata for Preview build on holdfix6
8ba8e1e chore(p1): trigger Preview redeploy for holdfix6 env
dc49f38 docs(p1): record holdfix6 Preview smoke PASS
c8106fa feat(qa): authorize S1/S2/S5 Preview allow gates
a7aaa23 docs(qa): record S1/S2/S5 Preview deploy URL after env redeploy
e16b196 feat(p1): add Production allow gate for holdfix6 controlled enable
b56c322 merge: P1 holdfix6 controlled Production allow gate
f409068 docs(qa): record P1 holdfix6 Production enable verify on www
7776d58 merge: S1/S2/S5 Preview-passed code; add S1 Production allow gate
fe26910 docs(qa): record S1 Entry Copy v2 Controlled Production enable on www
34e6a17 docs(agents): note S1 Controlled Production board state
2156d95 Ship frozen S4 revised-gate marker for Hosted Preview only
dfff325 Include frozen B4 live-voice frames so the revised-gate preview build resolves
dfdb8b0 Add the explicit S4 Production allow gate for the frozen marker
45c76df Record S4 Controlled Production enablement and the www smoke
```

Remote also changes **`package.json`** (+8) among ~46 files in `HEAD...origin/main`.

---

## 2. Minimal Preview scope → required product surfaces

| Surface | How it ships | Flag? |
|---|---|---|
| Quiet Completion EN/ZH shown | Existing quiet path in turn | None |
| P2 Unified Response Discipline | `lib/wisewave-prompts.ts` body + ZH appendix append in turn | **None** (always-on) |
| BR-D1 Quiet → not continuity-eligible | `lib/wisewave-quiet-completion-insight.ts` + turn insight create | Unconditional with code |
| BR-D2 Continuity grammar | `lib/wisewave-continuity-grammar.ts` + turn continuity fallback | Unconditional with code |
| BR-A0 suppress diagnostics | `lib/wisewave-pre-persist-suppress-diagnostics.ts` + turn emit | Instrumentation |
| Canonical persist | Existing turn persist path | None |
| Inventory five | Modules present; **env unset** | Exact `"true"` only; hosted force-OFF |

**Build fact:** local `app/api/chat/turn/route.ts` **imports** handoff, CS, Class4, C1, C2, chat-turn-boundary (→ P3), A0, Quiet, grammar, prompts.  
Therefore those modules must be **in the commit set for TypeScript/build**, even though Preview **claims** leave their flags OFF.

---

## 3. Exact path sets

### 3.1 Set R0 — RC core (must include)

| Path | Tracked state | Role |
|---|---|---|
| `app/api/chat/turn/route.ts` | **M** (also remote-overlap) | Wires Quiet/D1/D2/A0/P2 ZH appendix + inventory imports |
| `lib/wisewave-prompts.ts` | **M** (remote: **no** change) | P2 discipline text + `P2_ZH_*` / marker exports |
| `lib/wisewave-quiet-completion-insight.ts` | **??** | BR-D1 |
| `lib/wisewave-quiet-completion-insight.test.ts` | **??** | D1 tests |
| `lib/wisewave-continuity-grammar.ts` | **??** | BR-D2 |
| `lib/wisewave-continuity-grammar.test.ts` | **??** | D2 tests |
| `lib/wisewave-pre-persist-suppress-diagnostics.ts` | **??** | BR-A0 |
| `lib/wisewave-pre-persist-suppress-diagnostics.test.ts` | **??** | A0 tests |

### 3.2 Set R1 — compile / route substrate (must include for local turn to build)

| Path | Tracked state | Role | Preview claim? |
|---|---|---|---|
| `lib/wisewave-p1-turn-handoff.ts` | **??** (not in `HEAD`; **on origin**; local≠origin ~39 lines) | Import of local turn | No hosted claim beyond existing handoff policy |
| `lib/wisewave-p1-turn-handoff.test.ts` | **??** | Tests | — |
| `lib/wisewave-p0-safety-override.ts` | **M** (remote-overlap) | Imported by turn | Not a Gate B-R2 claim |
| `lib/wisewave-p0-safety-override.test.ts` | dirty if present | Paired test | — |
| `lib/wisewave-chat-turn-boundary.ts` | **M** (remote-overlap) | Safety path; imports P3 helper | Flags-OFF → P3 dormant |
| `lib/wisewave-chat-turn-boundary.test.ts` | **M** | Tests | — |
| `lib/wisewave-p3-r1-reported-speech.ts` | **??** | Imported via boundary | **OFF** — no hosted P3 claim |
| `lib/wisewave-p3-r1-reported-speech.test.ts` | **??** | Tests | — |
| `lib/wisewave-p1-continue-stuck-model-path.ts` | **??** | Imported by turn | **OFF** |
| `lib/wisewave-p1-continue-stuck-model-path.test.ts` | **??** | Tests | — |
| `lib/wisewave-class4-clarification-presentation.ts` | **??** | Imported by turn | **OFF** |
| `lib/wisewave-class4-clarification-presentation.test.ts` | **??** | Tests | — |
| `lib/wisewave-durable-insight-c1.ts` | **??** | Imported by turn (+ local continuity) | **OFF** |
| `lib/wisewave-durable-insight-c1.test.ts` | **??** | Tests | — |
| `lib/wisewave-durable-insight-c2.ts` | **??** | Imported by turn | **OFF** |
| `lib/wisewave-durable-insight-c2.test.ts` | **??** | Tests | — |

### 3.3 Set R2 — recommended WT fidelity (include unless Tree strips)

| Path | Tracked state | Why |
|---|---|---|
| `app/api/chat/continuity/route.ts` | **M** | Local C1 surface wire; with C1 OFF behaves like omit-disabled; keeps WT coherent |
| `lib/wisewave-p2-unified-discipline.test.ts` | **??** | P2 regression aid |
| `tsconfig.json` | **M** | Gate A compile integrity (excludes scratch) |
| `lib/full-route-harness.test.ts` | dirty if present | Gate A / reproduce harness |
| `lib/full-route-harness/**` | dirty if present | Harness support |

### 3.4 Set R3 — docs / evidence (separate commit preferred)

Include **only** Gate A / Gate B / B-R / RC / flags-OFF AC docs, e.g.:

- `docs/qa/WISEWAVE_INTEGRATED_RELEASE_CANDIDATE_HOSTED_PREVIEW_READINESS_PACKAGE_v1_NOVA_2026-12-03.md`
- `docs/qa/WISEWAVE_RC_COMMIT_MANIFEST_AND_REMOTE_DIVERGENCE_REVIEW_v1_NOVA_2026-12-03.md` *(this file)*
- `docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md`
- `docs/qa/GATE_B_R2_RC_PACKAGE_REVIEW_TREE_2026-12-03.md`
- `docs/qa/WISEWAVE_RC_PACKAGE_LUMEN_REVIEW_NOTE_2026-12-03.md`
- All `docs/qa/GATE_B_*` / `WISEWAVE_GATE_B_*` / Gate A delivery + Founder auth filings listed in the RC package evidence index

Optional (Tree call): `qa-artifacts/gate-b-full-route/**`, `qa-artifacts/gate-b-r2-live/**`, `scripts/gate-b-*.ts` — evidence only; **not** required to run Hosted Preview product.

### 3.5 Explicit EXCLUDE (do not stage)

| Bucket | Examples / rule |
|---|---|
| Secrets / local | `.env`, `.env.local`, DB dumps, credentials |
| Env example overlap | `.env.example` (remote-overlap; not required for RC scope) |
| Whole-tree / site | `app/(wisewave-site)/**`, most `components/wisewave-site/**` |
| Mobile | `mobile/**` |
| WW-V2 schema/UI | `prisma/schema.prisma` WwV2 models (+47 local), `app/spaces/**`, `app/api/chat/ww-v2/**`, `components/wisewave-v2/**` unless Tree proves build break |
| `package.json` | Local script sprawl + remote-overlap — prefer **vitest path commands** (§7) over staging unless Tree requires scripts |
| S4 / Stage1 bulk | ~244 paths matching S4/relational-promise harvest |
| Unrelated docs / AGENTS / memory / soul | Not Preview scope |
| Misc remainder | ~900+ porcelain paths not in R0–R3 |

**Rule:** never `git add -A`.

---

## 4. Remote divergence & overlap

### 4.1 Critical path matrix

| Path | In `HEAD`? | Local dirty | On `origin/main` delta vs `HEAD` | Classification |
|---|---|---|---|---|
| `app/api/chat/turn/route.ts` | Yes | **M** | **+271 / −11** | **HARD OVERLAP** — Gate B WT ≠ remote allow-gate era turn |
| `lib/wisewave-p1-turn-handoff.ts` | **No** | **??** | **Added** on origin (+529 in range) | **HARD OVERLAP** — must ship **local** Gate B handoff for WT fidelity; ≠ origin (~39-line diff vs origin blob) |
| `lib/wisewave-prompts.ts` | Yes | **M** | **None** | Safe vs remote |
| D1/D2/A0 modules | No | **??** | **None** | Safe vs remote |
| Inventory five modules | No | **??** | **None** | Safe vs remote |
| `lib/wisewave-chat-turn-boundary.ts` | Yes | **M** | Yes (in 36-file overlap set) | **SOFT OVERLAP** — include local; reconcile later |
| `lib/wisewave-p0-safety-override.ts` | Yes | **M** | Yes | **SOFT OVERLAP** |
| `package.json` | Yes | **M** | +8 | Prefer **exclude** from RC commit |
| `prisma/schema.prisma` | Yes | **M** (+WwV2) | None in range | **Exclude** from minimal RC |

### 4.2 Dirty ∩ remote file overlap (36 paths)

Includes turn, chat page, handoff, boundary, S1/S2/S5 modules, S4 packs, several QA docs, `package.json`, `.env.example`.  
**RC commit must not blindly add this entire intersection** — only R0–R2 named paths (and R3 docs).

### 4.3 Can RC avoid integrating unrelated remote changes?

**Yes.** Create commit(s) from `HEAD` + R0–R3 only.  
**Deployable** as a Preview branch pointing at the resulting SHA.  
**Not** the same as updating `origin/main`.  
**Later** merge of the 17 requires an explicit Founder/Tree integration letter facing turn+handoff conflicts.

---

## 5. Proposed commit sequence (execution **forbidden** until Founder AUTHORIZE RC COMMIT)

Use **path-named** `git add -- path…` only. Suggested messages (draft):

### Commit 1 — `rc-substrate` (R1 + tsconfig/harness from R2)

Stage: handoff (+test), CS (+test), Class4 (+test), C1 (+test), C2 (+test), P3 (+test), `chat-turn-boundary` (+test), `p0-safety-override` (+test if dirty), `tsconfig.json`, full-route harness if included.

Draft message:

```text
rc(substrate): add Gate B turn compile deps (flags default-off)

Handoff/CS/Class4/C1/C2/P3 modules and boundary wiring required by local turn.
No hosted activation; inventory flags remain exact-true and hosted-blocked.
```

### Commit 2 — `rc-core` (R0 + continuity if Tree keeps R2)

Stage: `turn/route.ts`, `wisewave-prompts.ts`, Quiet/D1, grammar/D2, A0 (+tests), optional `continuity/route.ts`.

Draft message:

```text
rc(core): P2 discipline + Quiet D1/D2 + A0 diagnostics on turn

Flags-OFF Preview scope surfaces only. No A1. No inventory flag defaults ON.
```

### Commit 3 — `rc-docs` (R3)

Stage: named `docs/qa/*` Gate A/B/RC/AC files only.

Draft message:

```text
docs(qa): Gate B-R2 RC package, flags-OFF AC, commit manifest
```

**Optional Commit 4 — artifacts/scripts** only if Tree wants evidence in-repo.

### Staging command pattern (future letter only)

```text
git add -- app/api/chat/turn/route.ts lib/wisewave-prompts.ts
git add -- lib/wisewave-quiet-completion-insight.ts lib/wisewave-quiet-completion-insight.test.ts
git add -- lib/wisewave-continuity-grammar.ts lib/wisewave-continuity-grammar.test.ts
git add -- lib/wisewave-pre-persist-suppress-diagnostics.ts lib/wisewave-pre-persist-suppress-diagnostics.test.ts
# …then each R1 path explicitly…
# never: git add -A
```

### Proposed deployment SHA

- After authorized commits: record `git rev-parse HEAD` as **`RC_FLAGS_OFF_v1`**.  
- Hosted Preview (future letter) deploys **that SHA**, not “latest main”.  
- Rollback deploy: previous production/preview SHA **or** revert commits 2→1 in reverse.

---

## 6. P2 targeted reverse patch (Founder §6)

**Do not** `git checkout <old> -- lib/wisewave-prompts.ts` wholesale if that drops unrelated accepted edits in the same file.

### 6.1 What to reverse

| Piece | Location (current WT) | Action |
|---|---|---|
| EN Unified Response Discipline body | `lib/wisewave-prompts.ts` ~lines **211–243** (section under “Response discipline (Unified Response Discipline v1 — Aurora)” through coaching-avoidance bullets as applicable) | Restore **pre-P2** “Response discipline” wording from `HEAD` (`32f0080`) **for that section only** |
| ZH calibration appendix | `P2_ZH_LANGUAGE_CALIBRATION_APPENDIX` export ~**462** | Remove export **or** stop appending it |
| Marker constant | `P2_UNIFIED_RESPONSE_DISCIPLINE_MARKER` ~**464** | Remove if unused after rollback |
| Turn append | `app/api/chat/turn/route.ts` uses `P2_ZH_LANGUAGE_CALIBRATION_APPENDIX` (~2528) | Remove ZH appendix injection when rolling back P2 |

### 6.2 Procedure (future rollback letter)

1. Extract section from `git show 32f00807621c17657b2ae03e0d8d54a4c48c4616:lib/wisewave-prompts.ts` for the pre-P2 Response discipline block.  
2. Replace **only** the Unified P2 block in the current file; keep any non-P2 edits Tree has accepted.  
3. Remove or guard ZH appendix export + turn append.  
4. Redeploy.  
5. **Prompt-fidelity verification:** confirm live system prompt no longer contains Unified Response Discipline v1 Aurora block; confirm ZH turns do not receive `P2_ZH_LANGUAGE_CALIBRATION_APPENDIX`.  
6. **Note (Tree):** marker string is a **source constant**, not necessarily embedded in model-visible prompt text — absence of marker alone is **not** sufficient rollback proof.

### 6.3 Inventory flag rollback (orthogonal)

Unset all five `ENABLE_*` → experiments OFF. **Does not** remove P2, D1, or D2.

---

## 7. Reproducible verification (no provider)

Run **before** any future commit letter closes, on the staged tree:

```text
npx tsc --noEmit
npm run build
npx vitest run lib/wisewave-quiet-completion-insight.test.ts
npx vitest run lib/wisewave-continuity-grammar.test.ts
npx vitest run lib/wisewave-pre-persist-suppress-diagnostics.test.ts
npx vitest run lib/wisewave-p2-unified-discipline.test.ts
npx vitest run lib/wisewave-class4-clarification-presentation.test.ts
npx vitest run lib/wisewave-p3-r1-reported-speech.test.ts
npx vitest run lib/wisewave-durable-insight-c1.test.ts lib/wisewave-durable-insight-c2.test.ts
npx vitest run lib/wisewave-p1-continue-stuck-model-path.test.ts
npx vitest run lib/wisewave-p1-turn-handoff.test.ts lib/wisewave-p0-safety-override.test.ts
npm run test:full-route-harness
```

**Lumen:** flags-OFF Hosted Preview AC remains  
`docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md` — unchanged by this prep.  
If commit set strips R1 modules incorrectly → build break → minimum regression = §7 + AC smoke **after** future Preview auth (provider only then).

---

## 8. Configuration / Prisma / dependencies

| Item | RC posture |
|---|---|
| Node/Next/Prisma runtime | Existing app; no new npm dependency required for R0–R1 |
| `DATABASE_URL` | Required for persist smoke; not committed |
| `OPENAI_API_KEY` | Required for future Preview smoke only; not committed |
| Inventory five env | **Unset** on Preview |
| Prompt overrides | `OPENAI_CHAT_SYSTEM_PROMPT*` **unset** |
| Prisma WwV2 models in dirty schema | **Exclude** from minimal RC; Quiet/D1 do not require them |
| Contaminants | Keep `ENABLE_J_MICROSHIFT` / WW-V2 spaces unset for Preview purity |

---

## 9. Rollback & failure containment (post-commit / post-Preview)

| Failure | Action |
|---|---|
| Bad Quiet / D1 / D2 | Revert Commit 2 paths (or targeted file reverts); redeploy |
| P2 quality fail | §6 targeted reverse patch + redeploy + fidelity check |
| Build break from missing R1 | Restore missing named modules; do not `add -A` |
| Accidental flag ON | Unset ENABLE_*; redeploy |
| Wrong base (merged 17 by mistake) | Stop; Tree re-classes; do not continue Preview |

---

## 10. Asks

### Tree

Recommend **one** safe integration strategy (Nova proposes **Strategy A** in §0).  
Classify HARD OVERLAP turn + handoff.  
Confirm R2 continuity / harness include-or-strip.  
Confirm `package.json` / prisma **exclude**.  
State whether any remote commit is a **deploy dependency** for flags-OFF Preview (Nova: no).

### Lumen

Confirm R0–R1 contents suffice to reproduce accepted local tests for flags-OFF scope.  
If R2 continuity excluded, note any AC impact (expect **none** for flags-OFF claims).  
Preserve locked Preview AC; list minimum regression if baseline paths change at commit time.

### Acting Aurora

Complete pending EN/ZH visible-quality review (Quiet, P2, clarify WP, category fidelity, residuals / Preview limits).

---

## 11. Standing & next Founder gates

| Gate | Status |
|---|---|
| Product remediation loop | **CLOSED** |
| This prep | **COMPLETE** (docs) |
| Commit execution | **NOT AUTHORIZED** |
| Hosted Preview | **NOT AUTHORIZED** |
| Next request (after Tree/Lumen/Aurora accept) | **FOUNDER AUTHORIZE RC COMMIT** |
| After SHA verify | **FOUNDER AUTHORIZE HOSTED PREVIEW — FLAGS OFF** |

**END — RC Commit Manifest & Remote Divergence Review v1.0**
