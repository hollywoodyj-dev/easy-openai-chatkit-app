# WISEWAVE — RC DB Schema Migration Readiness Package v1.0

**Date:** 2026-12-03  
**From:** Nova  
**Under:** Founder AUTHORIZE ALT-COMPILE IMPLEMENTATION + ALT-SCHEMA READINESS §3  
**Companion:** `docs/qa/WISEWAVE_RC_C4_COMPILE_CLOSURE_CLEAN_SHA_REPORT_v1_NOVA_2026-12-03.md`  
**Tree escalate:** three WwV2 models; no stubs for `readKeepHistoryOwner`

```text
READINESS PACKAGE ONLY — no hosted / production migration under this letter
No provider · No push · No Preview deploy
Ordinary chat with zero Permit rows must remain open (Tree)
```

---

## 0. Explicit decision recommendation

### **READY FOR ISOLATED DB VALIDATION AUTHORIZATION**

Rationale:

- Exact Prisma models match the accepted dirty-WT schema diff (+47 lines; three models only).  
- Exact SQL already exists as untracked migrations in the accepted WT (not on freeze `32f0080`).  
- No foreign keys to other tables — low coupling.  
- Runtime need is proven: every turn calls `resolveKeepHistoryAccess` → `readKeepHistoryOwner` → `ww_v2_keep_read_permits`.  
- Empty permit set allows ordinary chat; tables must **exist** for the query to succeed.

**Not** Hosted Preview authorization. **Not** Production migration authorization.

---

## 1. Why schema is required

```text
POST /api/chat/turn
  → resolveKeepHistoryAccess(request, sessionId)
       → readKeepHistoryOwner(conversationId)  // $queryRaw on ww_v2_keep_read_permits
```

Keep-read **flag is not consulted**. Harness mocks `$queryRaw` → empty; **not** real-DB proof.

---

## 2. Exact Prisma schema diff (three models only)

Relative to freeze `32f0080` `prisma/schema.prisma` (append after `MarketingConversionEvent`):

```prisma
/// Wisewave 2.0 user-confirmed keep. Not chat continuity and not Insight.
/// A draft row is not a saved line. deletedAt hides it from both lists.
model WwV2Keep {
  id          String    @id @default(cuid())
  userId      String    @map("user_id")
  kind        String
  status      String
  body        String    @db.Text
  sourceText  String?   @map("source_text") @db.Text
  createdAt   DateTime  @default(now()) @map("created_at")
  confirmedAt DateTime? @map("confirmed_at")
  deletedAt   DateTime? @map("deleted_at")

  @@index([userId, status, kind])
  @@map("ww_v2_keeps")
}

/// One reviewed Keep attached to one conversation.
/// bodySha256 binds the exact text that is shown and sent.
/// consumedAt ends that attachment. At most one unconsumed row per user and conversation.
model WwV2KeepReadPermit {
  id             String    @id
  userId         String    @map("user_id")
  conversationId String    @map("conversation_id")
  keepId         String    @map("keep_id")
  bodySha256     String    @map("body_sha256")
  createdAt      DateTime  @default(now()) @map("created_at")
  consumedAt     DateTime? @map("consumed_at")

  @@index([userId])
  @@map("ww_v2_keep_read_permits")
}

/// Stage 2 or 3 access for Wisewave 2.0. Not the existing Subscription row.
model WwV2StageGrant {
  id             String   @id @default(cuid())
  userId         String   @unique @map("user_id")
  stage          Int
  status         String   @default("active")
  source         String
  externalPlanId String?  @map("external_plan_id")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")

  @@map("ww_v2_stage_grants")
}
```

**No other schema models** in this package.

---

## 3. Exact SQL migrations (accepted WT sources)

Untracked on freeze; present in dirty WT (implementation reference — **not** applied hosted under this letter):

| Order | Path | Purpose |
|---|---|---|
| 1 | `prisma/migrations/20261026180000_ww_v2_keeps_and_stage_grants/migration.sql` | Create `ww_v2_keeps` + `ww_v2_stage_grants` |
| 2 | `prisma/migrations/20261102120000_ww_v2_keep_read_permits/migration.sql` | Create `ww_v2_keep_read_permits` |
| 3 | `prisma/migrations/20261104193000_ww_v2_keep_read_one_active/migration.sql` | Partial unique index: one active permit per `(user_id, conversation_id)` |

### 3.1 Tables / indexes / constraints / FKs

| Table | PK | Indexes | FKs |
|---|---|---|---|
| `ww_v2_keeps` | `id` TEXT | `(user_id, status, kind)` | **None** |
| `ww_v2_stage_grants` | `id` TEXT | UNIQUE `user_id` | **None** |
| `ww_v2_keep_read_permits` | `id` TEXT | `(user_id)`; UNIQUE partial `(user_id, conversation_id) WHERE consumed_at IS NULL` | **None** (logical refs only) |

### 3.2 SQL verbatim (readiness record)

**Migration 1 — keeps + stage grants**

```sql
CREATE TABLE "ww_v2_keeps" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "source_text" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMP(3),
    "deleted_at" TIMESTAMP(3),
    CONSTRAINT "ww_v2_keeps_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ww_v2_keeps_user_id_status_kind_idx" ON "ww_v2_keeps"("user_id", "status", "kind");

CREATE TABLE "ww_v2_stage_grants" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "stage" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'active',
    "source" TEXT NOT NULL,
    "external_plan_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ww_v2_stage_grants_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "ww_v2_stage_grants_user_id_key" ON "ww_v2_stage_grants"("user_id");
```

**Migration 2 — permits**

```sql
CREATE TABLE IF NOT EXISTS "ww_v2_keep_read_permits" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "conversation_id" TEXT NOT NULL,
    "keep_id" TEXT NOT NULL,
    "body_sha256" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "consumed_at" TIMESTAMP(3),
    CONSTRAINT "ww_v2_keep_read_permits_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "ww_v2_keep_read_permits_user_id_idx"
    ON "ww_v2_keep_read_permits"("user_id");
```

**Migration 3 — one active permit**

```sql
UPDATE "ww_v2_keep_read_permits" AS older
SET "consumed_at" = CURRENT_TIMESTAMP
WHERE older."consumed_at" IS NULL
  AND EXISTS (
    SELECT 1 FROM "ww_v2_keep_read_permits" AS newer
    WHERE newer."user_id" = older."user_id"
      AND newer."conversation_id" = older."conversation_id"
      AND newer."consumed_at" IS NULL
      AND (
        newer."created_at" > older."created_at"
        OR (newer."created_at" = older."created_at" AND newer."id" > older."id")
      )
  );

CREATE UNIQUE INDEX IF NOT EXISTS "ww_v2_keep_read_permits_one_active_idx"
    ON "ww_v2_keep_read_permits" ("user_id", "conversation_id")
    WHERE "consumed_at" IS NULL;
```

---

## 4. Compatibility with deployed / freeze baseline

| Check | Finding |
|---|---|
| Freeze `32f0080` schema | **No** WwV2 models |
| Freeze migrations folder | **No** WwV2 migration dirs |
| Dirty WT | Schema + three migration dirs **untracked** |
| Name collisions | New `ww_v2_*` tables — unlikely to collide with Conversation/Message/Thread/Insight |
| Existing Subscription / PayPal | Explicitly **not** treated as stage grants (migration header comment) |

**Pre-apply checks (isolated DB letter):**

1. `\dt ww_v2_*` → expect none (or document prior partial apply).  
2. `SELECT * FROM "_prisma_migrations"` history vs proposed names.  
3. If tables already exist with different shape → **REVISE** (stop).  

---

## 5. Prisma Client generation

After schema append on the RC branch (future implement letter):

```text
npx prisma generate
```

Deploy order for **isolated** DB validation:

1. Commit schema + three migration folders onto `rc/flags-off-v1` (path-named; separate Founder letter if not included in DB-validation auth).  
2. Provision disposable Postgres with freeze baseline migrations applied first.  
3. `npx prisma migrate deploy` (or apply the three SQL files in order).  
4. `npx prisma generate` in the app that will run turns.  
5. Run Founder §4 validation checklist (real `$queryRaw`, not harness mock).

---

## 6. Evidence: ordinary chat with no Permit row

From `lib/wisewave-v2-keep-history-guard.ts` (committed in C4):

- `readKeepHistoryOwner` → `null` when no permit rows.  
- `keepHistoryAccess({ permitExists: false, ... })` → allow ordinary path.  
- Owner bearer required **only when** a permit row exists.

Therefore: **empty `ww_v2_keep_read_permits` + successful query** = intended ordinary-chat open.  
**Missing table** = turn fails before Quiet/P2/persist.

---

## 7. Migration failure / recovery (isolated DB)

| Failure | Recovery |
|---|---|
| Migrate 1 fails mid-way | Drop partial `ww_v2_keeps` / `ww_v2_stage_grants` if created; fix; retry |
| Migrate 2 fails | Drop `ww_v2_keep_read_permits` if partial; retry |
| Migrate 3 unique index fails | Inspect duplicate active permits; re-run consume UPDATE; then create index |
| Wrong database targeted | **Abort**; never point hosted Preview/Production URLs under this package |
| Need full reset | Destroy disposable DB; recreate from baseline + three migrations |

---

## 8. Future isolated DB validation checklist (Founder §4)

Must use disposable Postgres + real client (no mocked `$queryRaw`):

1. Reviewed migrations apply successfully.  
2. Three tables exist.  
3. `readKeepHistoryOwner` executes against actual DB.  
4. No Permit row → ordinary-chat path allowed.  
5. Quiet Completion EN/ZH works.  
6. Canonical persistence correct.  
7. Unauthorized Keep access denied when permit exists without matching bearer.  
8. No regression to bearer identity / safety boundaries.

---

## 9. Explicit non-claims

- Does **not** enable WW-V2 Spaces or Keep-read product surfaces.  
- Does **not** authorize Hosted Preview or Production migrate.  
- Does **not** integrate origin/main +17.  
- Adding Prisma models alone **does not** create tables — SQL migrate required.

---

## 10. Asks

**Tree:** Review migration contract, ordering, data safety, no-FK design.  
**Lumen:** Lock independent **real-database** AC (in addition to flags-OFF Preview AC).  
**Founder next:** AUTHORIZE ISOLATED DB VALIDATION (separate letter).

---

## 11. Recommendation (repeat)

# READY FOR ISOLATED DB VALIDATION AUTHORIZATION

**END — RC DB Schema Migration Readiness Package v1.0**
