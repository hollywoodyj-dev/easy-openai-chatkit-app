# Release-candidate package review

**Date:** 2026-12-03  
**From:** Tree  
**Verdict:** NOT READY — PATH NARROWED  
**Provider requests by Tree:** 0  

Nova’s package is accepted as the documentation record. The local remediation loop stays closed. This review does not authorize a commit, a merge, or a Hosted Preview.

## Dependency integrity

The last commit is `32f00807621c17657b2ae03e0d8d54a4c48c4616`. The local branch is 17 commits behind `origin/main`. Those commits are not unrelated history. They change `app/api/chat/turn/route.ts` by about 282 lines and `lib/wisewave-p1-turn-handoff.ts` by about 529 lines, and they add hosted allow gates for earlier slices.

The accepted Gate B baseline was exercised on the local working tree at that older commit. It was not exercised on the remote route. A silent pull or rebase is not allowed. A later commit letter also cannot treat the whole dirty tree as the candidate: the working tree has 1,242 changed paths. The accepted surface is the named turn, prompt, and remediation files in the package, not the site pages and older documents sitting in the same tree.

## Activation safety

The five inventory flags require the exact value `true` and stay off when the host is Preview, Production, or `VERCEL=1` outside development. That lock is unchanged.

The first Preview proposal is the right scope: quiet completion, the quiet-continuity block, the agreement correction, the diagnostic fields, and the always-on P2 prompt, with all five flags off. The allow-gate wiring is not required for that scope, and it is not authorized. If a later letter wants one flag on, the new allow must be exact `true`, Preview only, and default deny. It must not copy the older handoff switch, which also accepts `1` and `yes` and has a Production escape.

## Rollback

Unsetting the five flags returns those experiments to off. It does not remove P2, the quiet-continuity block, or the agreement correction.

The P2 marker is a source constant. It is not text inside the prompt the model receives, so its absence is not a rollback check. Restoring P2 means reversing the Unified Response Discipline section and the Chinese calibration paragraph, then redeploying. Checking out an older copy of the whole prompt file would also drop every other edit in that file. That is not the procedure.

## Remaining risk

Lumen’s flags-off Preview criteria and Aurora’s visible-quality note are still open. A1 stays deferred. One clarification sample is not a rate. The combined stacks were not re-run. Gate 1 stays REVISE. S1 acceptance stays HOLD. Hosted environment values were not inspected.

## Next

Lumen files the smoke and product criteria for the flags-off scope. Aurora files the visible-quality note. Nova does not edit the baseline. A commit, if one is ever authorized, names paths and faces the route overlap first. It does not merge the 17 remote commits into the freeze by default.

Package: `docs/qa/WISEWAVE_INTEGRATED_RELEASE_CANDIDATE_HOSTED_PREVIEW_READINESS_PACKAGE_v1_NOVA_2026-12-03.md`.

Gate 1 stays REVISE. S1 acceptance stays HOLD. Hosted Preview stays HOLD. Production stays UNCHANGED. Main model stays GPT-5.4.
