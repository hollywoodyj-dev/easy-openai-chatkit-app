# WISEWAVE — RC Isolated Commit & Clean-SHA Verification Report v1.0

**Date:** 2026-12-03  
**From:** Nova  
**Under:** Founder AUTHORIZE ISOLATED RC COMMIT — NO PREVIEW DEPLOYMENT  
**Tree Strategy A:** `docs/qa/RC_COMMIT_INTEGRITY_TREE_2026-12-03.md`  
**Manifest:** `docs/qa/WISEWAVE_RC_COMMIT_MANIFEST_AND_REMOTE_DIVERGENCE_REVIEW_v1_NOVA_2026-12-03.md`

```text
VERDICT: CLEAN-SHA VERIFICATION FAIL — STOPPED FOR TREE
Isolated branch created · Commits 1–2 landed · Commit 3 = this discrepancy record + QA docs
Dirty working tree preserved · No pull/merge/rebase of origin +17 · No push · No provider · No Preview
Scope was NOT auto-expanded when omitted compile deps appeared
```

---

## 0. Recommendation (Hosted Preview)

| Question | Answer |
|---|---|
| Ready for **FOUNDER AUTHORIZE HOSTED PREVIEW — FLAGS OFF**? | **NO** |
| Ready to treat current tip as deployable RC? | **NO** |
| Smallest next action | **Tree** classifies proposed **R1-COMPILE-CLOSURE** (§6) → Founder/Tree authorize additive path-named commit(s) on `rc/flags-off-v1` → re-run clean-SHA verification → then Lumen/Tree acceptance |

---

## 1. Branch & SHAs

| Item | Value |
|---|---|
| Freeze base | `32f00807621c17657b2ae03e0d8d54a4c48c4616` |
| Branch | `rc/flags-off-v1` |
| Worktree (isolated) | `c:\github\chatkit\easy-openai-chatkit-app-rc-flags-off` |
| Original dirty WT | `c:\github\chatkit\easy-openai-chatkit-app` — **untouched** (still dirty; not used as acceptance subject) |
| Commit 1 (substrate) | `23bb671f207097a99d818ca2b4f1c7db1b60e05f` |
| Commit 2 (core) | `e09a5935c32116ffccfbf9821968e7f8f432b27d` |
| Commit 3 (docs / this report) | *(recorded after this file is committed on the branch)* |
| `origin/main` | **not** merged (`45c76dff…` remains 17 ahead of freeze) |

---

## 2. Commit list & included paths

### Commit 1 — `rc(substrate): Gate B turn compile deps (flags default-off)`

```text
lib/full-route-harness.test.ts
lib/full-route-harness/memory-db.ts
lib/wisewave-chat-turn-boundary.test.ts
lib/wisewave-chat-turn-boundary.ts
lib/wisewave-class4-clarification-presentation.test.ts
lib/wisewave-class4-clarification-presentation.ts
lib/wisewave-durable-insight-c1.test.ts
lib/wisewave-durable-insight-c1.ts
lib/wisewave-durable-insight-c2.test.ts
lib/wisewave-durable-insight-c2.ts
lib/wisewave-p0-safety-override.test.ts
lib/wisewave-p0-safety-override.ts
lib/wisewave-p1-continue-stuck-model-path.test.ts
lib/wisewave-p1-continue-stuck-model-path.ts
lib/wisewave-p1-turn-handoff.test.ts
lib/wisewave-p1-turn-handoff.ts
lib/wisewave-p3-r1-reported-speech.test.ts
lib/wisewave-p3-r1-reported-speech.ts
tsconfig.json
```

### Commit 2 — `rc(core): P2 discipline + Quiet D1/D2 + A0 on turn`

```text
app/api/chat/continuity/route.ts
app/api/chat/turn/route.ts
lib/wisewave-continuity-grammar.test.ts
lib/wisewave-continuity-grammar.ts
lib/wisewave-p2-unified-discipline.test.ts
lib/wisewave-pre-persist-suppress-diagnostics.test.ts
lib/wisewave-pre-persist-suppress-diagnostics.ts
lib/wisewave-prompts.ts
lib/wisewave-quiet-completion-insight.test.ts
lib/wisewave-quiet-completion-insight.ts
```

### Commit 3 — docs (path-named R3 + this report)

Named Gate A/B/RC/AC integrity docs only (see staged list in commit). No product code.

**Not used:** `git add -A`. No secrets, prisma WwV2 schema, `package.json`, site/mobile, S4 harvest.

---

## 3. Clean-worktree status

| Check | Result |
|---|---|
| Commits created in isolated worktree from freeze | **YES** |
| Original dirty WT preserved | **YES** |
| Acceptance subject | Committed tree on `rc/flags-off-v1` only |
| After commit 2, worktree clean before verify | **YES** (`git status` clean) |

---

## 4. Build & regression results (on `e09a593` committed tree)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **FAIL** (see §5) |
| `npm run build` | **NOT RUN** (blocked by tsc) |
| Full-route harness | **NOT RUN** |
| Quiet D1 / grammar D2 / A0 / P2 tests | **NOT RUN** |
| Safety / handoff / C1 / C2 / P3 / Class4 / CS suites | **NOT RUN** |
| Provider calls | **0** |

### 4.1 Flag-state verification

Not fully executed (compile fail). By code inspection of committed R1 modules: each inventory helper still requires exact `"true"` and applies hosted force-OFF. **Env left unset** in the worktree. Preview claims remain flags-OFF **if/when** compile closes.

---

## 5. Failure evidence (`tsc` on committed SHA)

Representative errors (committed turn/continuity import modules **absent** from freeze and **not** in R0/R1 commits):

```text
continuity/route.ts — missing:
  @/lib/wisewave-v2-keep-history-guard
  @/lib/wisewave-v2-keep-read
  @/lib/wisewave-chat-turn-response

turn/route.ts — missing / incomplete vs freeze blob:
  trustedUserIdFromBearer from @/lib/chat-identity  (local M vs freeze)
  @/lib/wisewave-v2-keep-read
  @/lib/wisewave-v2-keep-history-guard
  @/lib/wisewave-v2-keep-store
  @/lib/wisewave-p1-reflection-literacy
  @/lib/wisewave-response-governance-steps
  @/lib/wisewave-first-question-affordance
  adviceOnlyAsideFromLength from @/lib/wisewave-drift-suppression-fallback  (local M)
  @/lib/wisewave-distinction-salvage
  @/lib/wisewave-evidence-source-validator
  @/lib/wisewave-chat-turn-response
  @/lib/wisewave-s1-purpose-contract
  @/lib/wisewave-hcos-v3-runtime
  @/lib/wisewave-m2-02-response-sufficiency
  @/lib/wisewave-presentation-recovery
  @/lib/wisewave-extraction-block-withhold

boundary/class4 — missing:
  @/lib/wisewave-evidence-source-validator
  @/lib/wisewave-m2-02-response-sufficiency
```

Also observed (may be environmental / pre-existing): `components/wisewave-site/MobileOpenAppBanner.tsx` → `@/app/icon.png` types.

**Nova action per Founder §3:** **STOP** — did **not** auto-add omitted dependencies.

---

## 6. Proposed R1-COMPILE-CLOSURE (for Tree — not applied)

BFS of `@/` imports from dirty-WT `turn/route.ts` + `continuity/route.ts` shows modules **not in freeze** that the local Gate B turn expects. Minus paths already in commits 1–2, **proposed additive set:**

### 6.1 Untracked modules to add (compile substrate)

| Path |
|---|
| `lib/wisewave-chat-turn-response.ts` |
| `lib/wisewave-distinction-salvage.ts` |
| `lib/wisewave-evidence-source-validator.ts` |
| `lib/wisewave-extraction-block-withhold.ts` |
| `lib/wisewave-first-question-affordance.ts` |
| `lib/wisewave-hcos-v3-runtime.ts` |
| `lib/wisewave-m2-02-response-sufficiency.ts` |
| `lib/wisewave-p1-reflection-literacy.ts` |
| `lib/wisewave-presentation-recovery.ts` |
| `lib/wisewave-relational-promise-live-voice-frames.ts` |
| `lib/wisewave-relational-promise-revised-gate-boundary.ts` |
| `lib/wisewave-response-governance-steps.ts` |
| `lib/wisewave-s1-purpose-contract.ts` |
| `lib/wisewave-v2-keep-history-guard.ts` |
| `lib/wisewave-v2-keep-read.ts` |
| `lib/wisewave-v2-keeps.ts` |
| `lib/wisewave-v2-keep-store.ts` |
| `lib/wisewave-v2-spaces.ts` |

Plus paired `*.test.ts` only where required for the Founder-mandated regression list.

### 6.2 Modified freeze blobs also required by local turn

| Path | Note |
|---|---|
| `lib/chat-identity.ts` | exports `trustedUserIdFromBearer` |
| `lib/wisewave-drift-suppression-fallback.ts` | exports `adviceOnlyAsideFromLength` |
| `lib/wisewave-relational-promise-guard.ts` | soft overlap with remote; local import chain |

### 6.3 Risks for Tree

| Risk | Note |
|---|---|
| WW-V2 keep/spaces modules | May pull further deps / Prisma types — previously **excluded** schema from RC; Tree must decide keep-import stubs vs schema include vs turn surgery (surgery = product change → out of this letter) |
| Further transitive gaps | After adding §6.1–6.2, re-run `tsc`; may need a second additive pass — still path-named, still no `git add -A` |
| Product behavior | Adding these modules restores **Gate B WT compile reality**; flags stay default-OFF; not a Preview claim expansion |

---

## 7. Source divergence disclosure

| Item | Disclosure |
|---|---|
| Remote +17 | **Not** integrated |
| `turn/route.ts` | Local Gate B file committed; **differs** from `origin/main` allow-gate era |
| `p1-turn-handoff.ts` | **Local** blob committed (not origin) |
| Isolated SHA vs Production main | Missing remote hosted allow gates by design (Strategy A) |
| Manifest R0+R1 | **Insufficient** alone for clean-SHA `tsc` — gap documented here |

---

## 8. CTRL-P2 targeted rollback (prepared; not executed)

When a green SHA exists, rollback remains:

1. Replace only Unified Response Discipline section in `lib/wisewave-prompts.ts` with freeze `32f0080` pre-P2 wording for that section.  
2. Remove/stop `P2_ZH_LANGUAGE_CALIBRATION_APPENDIX` export and turn-route append.  
3. Redeploy and verify model-visible prompt (marker absence alone ≠ proof).  
4. Do **not** wholesale checkout the entire prompts file if unrelated accepted edits exist.

---

## 9. Preview scope lock (unchanged)

Quiet EN/ZH · P2 · D1 · D2 · A0 · persist · five inventory flags **OFF**.  
No hosted P3/Class4/C1/C2/CS claims. A1 deferred.

Locked AC: `docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md` — **unchanged**.

---

## 10. Independent acceptance (pending)

| Role | Ask |
|---|---|
| **Tree** | Confirm FAIL is correct; accept/reject/narrow §6 R1-COMPILE-CLOSURE; decide WW-V2 keep modules vs schema |
| **Lumen** | Confirm flags-OFF AC unchanged; after a future green SHA, re-confirm clean-SHA regression list |
| **Aurora** | Maintain limited Preview quality scope / watchpoints (Founder accepted limited-scope assessment) |

---

## 11. Standing restrictions honored

No provider · No push to `origin/main` · No merge/rebase of 17 · No Preview/Production deploy · No experimental hosted flag ON · No additional product development beyond authorized path commits · Stopped on unexpected dependency gap

**END — RC Isolated Commit & Clean-SHA Verification Report v1.0**
