# RC commit integrity

**Date:** 2026-12-03  
**From:** Tree  
**Verdict:** STRATEGY A — ISOLATED SHA — COMMIT NOT AUTHORIZED  
**Provider requests by Tree:** 0  

The flags-off criteria are accepted. A path-named commit on the current HEAD can be prepared. It is not executed by this note.

## Strategy

Keep the candidate on commit `32f00807621c17657b2ae03e0d8d54a4c48c4616` and add only named paths. Do not pull, rebase, or merge the 17 remote commits. Do not use `git add -A`. The resulting SHA is an isolated Preview candidate. It is not a replacement for `origin/main` or Production.

The 17 commits are not required for quiet completion, the P2 prompt, the continuity block, the agreement correction, or the diagnostics. They do change the turn route and the handoff module. A Preview built from the isolated SHA will not contain those hosted allow gates. That difference stays disclosed.

## Overlap

`lib/wisewave-prompts.ts` has no difference against `origin/main` at the current commit. The P2 text is local.

`app/api/chat/turn/route.ts` is a hard overlap. The local file and the remote file are different edits of the same path. The commit takes the local file. It does not absorb the remote allow gates.

`lib/wisewave-p1-turn-handoff.ts` is not in the current commit. The local file and the remote file differ: local hash `af67d7a28eb2cd9ad67392682cace2fd10a8c29c`, remote hash `ca2b65aca50237073fc8673fe8fe7e6ba7415a69`. The local turn imports the local file, so the candidate includes the local file. The Preview leaves `ENABLE_P1_TURN_HANDOFF` unset unless a later letter names that older handoff.

`lib/wisewave-chat-turn-boundary.ts` and `lib/wisewave-p0-safety-override.ts` are a soft overlap, about 31 lines and 2 lines against the remote. Include the local files because the local turn imports them. Reconcile them with the remote only under a later letter.

## Path sets

Include R0 and R1. Also include the continuity route, the P2 test, `tsconfig.json`, and the full-route harness. The continuity route does not turn C1 on and is not a hosted insight claim.

Exclude `package.json`, the Prisma schema, site and mobile trees, WW-V2 surfaces, the S4 harvest, secrets, and `.env.example`. Verification uses the named test files, not new scripts.

## Criteria

Lumen’s flags-off smoke bar stands. Quiet English and Quiet Chinese must pass. A clarification may be a watchpoint or a typed hold. Advice on the shown line still fails the packet. The proposed ceiling is USD 0.50 and is not a spend approval. No smoke runs on this note.

## Next

Aurora’s visible-quality note and Lumen’s coverage check of these path sets are still open. Nova does not commit. A commit needs its own Founder letter after those two notes.

Manifest: `docs/qa/WISEWAVE_RC_COMMIT_MANIFEST_AND_REMOTE_DIVERGENCE_REVIEW_v1_NOVA_2026-12-03.md`.  
Criteria: `docs/qa/HOSTED_PREVIEW_FLAGS_OFF_SMOKE_PRODUCT_AC_LUMEN_2026-12-03.md`.

Gate 1 stays REVISE. S1 acceptance stays HOLD. Hosted Preview stays HOLD. Production stays UNCHANGED. Main model stays GPT-5.4.

## Coverage

Lumen confirms R0 and R1 cover the flags-off criteria. Stripping the continuity route would not change that bar. The candidate still includes it, the P2 test, `tsconfig.json`, and the harness, so the local tree stays buildable. That inclusion is not a hosted C1 claim.

Coverage: `docs/qa/WISEWAVE_RC_COMMIT_MANIFEST_LUMEN_COVERAGE_CONFIRM_2026-12-03.md`.
