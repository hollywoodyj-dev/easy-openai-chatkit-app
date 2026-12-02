# WISEWAVE — Integration Gate A · Build & Dependency Integrity · Delivery v1.0

**Date:** 2026-12-02  
**From:** Nova  
**Under:** Founder Integration & Release Authorization v1.0  
**Auth filing:** `docs/qa/WISEWAVE_INTEGRATION_RELEASE_AUTH_FOUNDER_2026-12-02.md`

**Status:** Gate A **PASS** locally — **not** Preview / Production · **not** Gate B full-route product QA complete  
**Experimental inventory flags:** remain default-OFF (hosted force-OFF unchanged)

---

## 0. Verdict

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **PASS** (0 errors; was 20 after Slice A) |
| `npm run build` | **PASS** (exit 0) |
| Full-route harness | **PASS** 2/2 |
| S1 lifecycle slice 02 | **PASS** 1/1 |
| WW-V2 spaces suite | **PASS** 29/29 |
| Persistence integrity | **PASS** 4/4 |
| Sample Gate 0 suites (P2, Class4) | **PASS** |

**Tree:** please review material diffs for scope/behavioral risk (per Founder §3).  
**Next:** Gate B — controlled per-candidate + combined full-route QA (Lumen independent).

---

## 1. Exact changes (Gate A)

### TypeScript / project scope

| File | Change | Behavior? |
|---|---|---|
| `tsconfig.json` | Exclude `tmp_*.ts(x)` + `docs/qa/review-packages/**` from compile (scratch/snapshots only; **not** disabling checks on app code) | No |
| `lib/wisewave-v2-billing.ts` | `9.99` / `19.99` as `const` literals for `BillingReadiness` | No |
| `app/api/chat/ww-v2/keeps/route.ts` | `stageForUser` → `Promise<WwV2Stage>` | No |
| `scripts/s4-frame-diag-b2.ts` | `scoreFamiliesFromFeatures` returns single `ScoredFamily \| null` (not array index) | Script only |
| `scripts/s4-live-sample-run.ts` | Narrow `apiKey` to `string` after guard | Script only |

### ESLint / Link (WW-V2 build blockers)

| File | Change |
|---|---|
| `app/spaces/page.tsx` | `<a href="/">` → `Link` |
| `components/wisewave-v2/SpacesChooser.tsx` | Internal nav/CTA `<a>` → `next/link` `Link` (skip `#main` stays `<a>`) |
| `components/wisewave-v2/WwV2StageChrome.tsx` | `/spaces` logo → `Link` |

### Harness / lifecycle (fixture compatibility; negative safety retained)

| File | Change |
|---|---|
| `lib/full-route-harness.test.ts` | Model-path candidates wrapped in S1 `IN_SCOPE` envelope; short-ask expects unhanded **salvage** (advice still forbidden) |
| `lib/wisewave-s1-lifecycle-slice-02.test.ts` | Salvage case expects `SALVAGE_KEPT` + `local_salvage`; EN drift/advice holds unchanged |

### Included prior

- Gate 0B Slice A typecheck unblockers (route Prisma JSON + S1 IN_SCOPE narrow + governance union).

---

## 2. Verification

```text
npx tsc --noEmit                         → 0 errors
npm run build                            → exit 0
npm run test:full-route-harness          → 2/2
npx vitest run lib/wisewave-s1-lifecycle-slice-02.test.ts → 1/1
npm run test:ww-v2-spaces                → 29/29
npx vitest run lib/wisewave-chat-turn-persistence-integrity.test.ts → 4/4
```

---

## 3. Dependency / rollback notes

| Topic | Note |
|---|---|
| Untracked substrates | Still present: handoff, M2-02, S1 purpose, governance steps, salvage, six experiment modules — **do not delete**; commit plan deferred to release candidate package |
| P2 | Still always-on in working-tree prompts (no ENABLE_*); Gate B must baseline-compare |
| Five flagged candidates | Default OFF + hosted force-OFF unchanged |
| Rollback Gate A | Revert listed files; restore tsconfig exclude; restore harness/lifecycle expects; Slice A rollback as previously filed |

---

## 4. Explicit non-claims

- Not Hosted Preview / Production.  
- Not per-candidate ON validation (Gate B).  
- Not combined P2+CS+Class4 product accept.  
- tsconfig exclude is **hygiene of non-app paths**, not weakening app/type/eslint gates.

---

## 5. Ask

Tree: confirm Gate A scope.  
Lumen: stand by for Gate B full-route protocol after Tree ack.  
Founder: Gate C/D remain separate letters.

**END — Integration Gate A Delivery v1.0**
