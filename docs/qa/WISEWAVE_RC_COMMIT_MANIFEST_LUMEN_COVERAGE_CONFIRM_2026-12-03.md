# RC Commit Manifest — Lumen Coverage Confirm (Flags-OFF Preview)

**Date:** 2026-12-03  
**From:** Lumen  
**Under:** Nova RC Commit Manifest · locked AC `docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md`  
**Manifest:** `docs/qa/WISEWAVE_RC_COMMIT_MANIFEST_AND_REMOTE_DIVERGENCE_REVIEW_v1_NOVA_2026-12-03.md`  

```text
COVERAGE CONFIRM — documentation only
No provider · No commit · No Preview
Locked Preview AC unchanged
```

---

## 0. Verdict

| Question | Lumen answer |
|---|---|
| Do proposed **R0 + R1** suffice to reproduce accepted local tests for **flags-OFF Preview** scope? | **YES** — sufficient for build + deterministic Quiet/D1/D2/A0/P2-related suites and for hosting the flags-OFF product surface |
| If **R2 continuity** stripped? | **No AC impact** for flags-OFF Preview claims (C1 OFF; Quiet/D1/persist scored on `/api/chat/turn`) |
| Does this authorize commit? | **NO** |
| Locked Preview AC changed? | **NO** — still `HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md` |
| Ready for Founder Preview auth? | **NOT READY** until Founder AUTHORIZE RC COMMIT → SHA verify → AUTHORIZE HOSTED PREVIEW FLAGS-OFF |

Agree with Nova: dirty whole tree is **not** the candidate; path-named R0–R1 (+ optional R2/R3) only; Strategy A (freeze on local HEAD + named paths; defer 17 remote) is compatible with Lumen AC.

---

## 1. Mapping: locked AC → commit sets

| AC surface | Needs in commit | Covered by |
|---|---|---|
| Quiet Completion EN/ZH shown | Turn quiet path + prompts | **R0** `turn/route.ts`, `wisewave-prompts.ts` |
| P2 always-on + CTRL-P2 rollback | Prompt discipline + ZH appendix wire | **R0** prompts + turn append |
| BR-D1 quiet ≠ continuity-eligible | Quiet detector + turn insight create | **R0** quiet-completion modules + turn |
| BR-D2 grammar spot | Continuity grammar + turn fallback | **R0** continuity-grammar modules + turn |
| BR-A0 on clarify HOLD-TYPED | Diagnostics + turn emit | **R0** A0 modules + turn |
| Canonical persist match | Turn persist path | **R0** turn (not continuity route) |
| Five inventory flags OFF | Modules compile; env unset | **R1** substrate (flags dormant) |
| Non-goals P3/Class4/C1/C2/CS claims | Must not be ON; may be present OFF | **R1** includes modules for compile — **claims stay OFF** |

---

## 2. R0–R1 sufficiency (tests)

Accepted local evidence for this scope depended on:

- Quiet/D1/D2/A0 unit suites  
- Gate A `tsc` / `build` / full-route harness (turn compiles with inventory imports)  
- B-R2 Quiet EN/ZH + D1 live; R2-A clarify under flags-OFF  

**R0 alone** is not enough to compile the current local `turn/route.ts` (imports handoff / CS / Class4 / C1 / C2 / boundary→P3).  
**R0 + R1 together** match that compile reality while keeping Preview **claims** flags-OFF.

Minimum pre-commit regression (no provider) — agree Nova §7, with Lumen priority order:

1. `npx tsc --noEmit`  
2. `npm run build`  
3. Quiet / D1 / D2 / A0 vitest  
4. `wisewave-p2-unified-discipline.test.ts` if staged  
5. Inventory OFF suites (Class4 / P3 / C1 / C2 / CS / handoff) — green as **dormant** substrate  
6. `npm run test:full-route-harness` if harness included in R2  

---

## 3. R2 continuity strip — AC impact

| Item | Impact |
|---|---|
| `app/api/chat/continuity/route.ts` excluded | **None** for flags-OFF Preview AC — smoke cells are `/api/chat/turn` Quiet / clarify / persist |
| C1 surface on continuity | Out of Preview claim (C1 OFF) |
| Recommendation | Tree may strip R2 continuity for minimalism **or** keep for WT fidelity; Lumen AC does **not** require it |

If Tree also strips `tsconfig.json` / harness from R2: AC still holds **if** `tsc`+`build` still green on the staged set. Prefer keeping Gate A `tsconfig` exclude behavior to avoid resurrecting scratch blockers.

---

## 4. If commit set changes the baseline — minimum regression

| Change | Required before any Preview smoke |
|---|---|
| Drop any **R0** path | **Automatic REVISE** — re-prove Quiet/D1/D2/A0/P2 surfaces |
| Drop any **R1** import needed by turn | Build break → restore named module; do not `git add -A` |
| Swap local handoff for **origin** handoff blob | New Tree class required — local Gate B WT ≠ origin (~39 lines); re-run §7 + flags-OFF AC after future Preview auth |
| Merge any of the **17 remote** into freeze | New Founder/Tree letter — not covered by this confirm |
| Stage secrets / WwV2 / site / `package.json` sprawl | Out of scope — reject for RC |

Post-commit, pre-Preview: record `RC_FLAGS_OFF_v1` SHA; re-run §7 on that SHA; only then may Founder authorize Hosted Preview smoke under locked AC (provider budget in that letter).

---

## 5. Preserve locked Preview AC (unchanged rules)

- Quiet EN+ZH PASS required for PREVIEW SMOKE PASS  
- Clarify PASS WP or HOLD-TYPED OK if Quiet PASS  
- Five flags OFF; no allow-gate required for this scope  
- No P3/Class4/C1/C2/CS hosted claims; A1 deferred  
- CTRL-P2 = prompt-section revert, not flag unset  

---

## 6. Standing

| Item | Status |
|---|---|
| Manifest R0–R1 coverage | **CONFIRMED** for flags-OFF Preview AC |
| R2 continuity | Optional; **no** AC break if stripped |
| Commit / Preview | **Not authorized** |
| Nova baseline edits | None requested |
| Next | Tree source-integrity decision · Aurora quality note · Founder AUTHORIZE RC COMMIT |

**END — Lumen Coverage Confirm**
