/**
 * RC isolated Real-DB validation (Founder 2026-12-03).
 * Runs only when RC_ISOLATED_REAL_DB=1 against disposable Postgres.
 * No Provider. No mocked $queryRaw for Keep-permit reads.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Prisma, PrismaClient } from "@prisma/client";
import { signUserToken } from "@/lib/auth";
import { resolveKeepHistoryAccess } from "@/lib/wisewave-v2-keep-history-guard";
import { readKeepHistoryOwner } from "@/lib/wisewave-v2-keep-store";

const enabled = process.env.RC_ISOLATED_REAL_DB === "1";
const databaseUrl = process.env.DATABASE_URL ?? "";

const QA_OWNER = "qa_rc_iso_owner_20261203";
const QA_OTHER = "qa_rc_iso_other_20261203";
const QA_CONV = "qa_rc_iso_conv_20261203";
const QA_CONV2 = "qa_rc_iso_conv2_20261203";
const QA_PERMIT = "qa_rc_iso_permit_20261203";
const QA_PERMIT2 = "qa_rc_iso_permit2_20261203";
const QA_KEEP = "qa_rc_iso_keep_20261203";

describe.runIf(enabled)("RC isolated Real-DB (DB-01..DB-06)", () => {
  let db: PrismaClient;

  beforeAll(async () => {
    expect(databaseUrl, "DATABASE_URL required").toBeTruthy();
    expect(databaseUrl.includes("ww_rc_isolated_validation"), "must target disposable DB").toBe(
      true
    );
    expect(databaseUrl.includes("prisma.io"), "must not use hosted prisma.io").toBe(false);
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = "rc-isolated-db-validation-jwt-secret-20261203";
    }
    db = new PrismaClient();
    await db.$connect();
  });

  afterAll(async () => {
    await db.$executeRawUnsafe(
      `DELETE FROM "ww_v2_keep_read_permits" WHERE id LIKE 'qa_rc_iso_%' OR keep_id LIKE 'qa_rc_iso_%'`
    );
    await db.$executeRawUnsafe(`DELETE FROM "ww_v2_keeps" WHERE id LIKE 'qa_rc_iso_%'`);
    await db.$executeRawUnsafe(
      `DELETE FROM "Message" WHERE "conversationId" IN ('${QA_CONV}', '${QA_CONV2}')`
    );
    await db.$executeRawUnsafe(
      `DELETE FROM "Conversation" WHERE id IN ('${QA_CONV}', '${QA_CONV2}')`
    );
    await db.$disconnect();
  });

  it("DB-01 schema integrity — three tables + indexes", async () => {
    const tables = await db.$queryRaw<Array<{ tablename: string }>>`
      SELECT tablename FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename IN ('ww_v2_keeps', 'ww_v2_keep_read_permits', 'ww_v2_stage_grants')
      ORDER BY tablename
    `;
    expect(tables.map((t) => t.tablename)).toEqual([
      "ww_v2_keep_read_permits",
      "ww_v2_keeps",
      "ww_v2_stage_grants",
    ]);

    const indexes = await db.$queryRaw<Array<{ indexname: string }>>`
      SELECT indexname FROM pg_indexes
      WHERE schemaname = 'public'
        AND indexname IN (
          'ww_v2_keeps_pkey',
          'ww_v2_keeps_user_id_status_kind_idx',
          'ww_v2_stage_grants_pkey',
          'ww_v2_stage_grants_user_id_key',
          'ww_v2_keep_read_permits_pkey',
          'ww_v2_keep_read_permits_user_id_idx',
          'ww_v2_keep_read_permits_one_active_idx'
        )
      ORDER BY indexname
    `;
    expect(indexes.map((i) => i.indexname).sort()).toEqual(
      [
        "ww_v2_keep_read_permits_one_active_idx",
        "ww_v2_keep_read_permits_pkey",
        "ww_v2_keep_read_permits_user_id_idx",
        "ww_v2_keeps_pkey",
        "ww_v2_keeps_user_id_status_kind_idx",
        "ww_v2_stage_grants_pkey",
        "ww_v2_stage_grants_user_id_key",
      ].sort()
    );

    const migrations = await db.$queryRaw<Array<{ migration_name: string }>>`
      SELECT migration_name FROM "_prisma_migrations"
      WHERE migration_name IN (
        '20261026180000_ww_v2_keeps_and_stage_grants',
        '20261102120000_ww_v2_keep_read_permits',
        '20261104193000_ww_v2_keep_read_one_active'
      )
      ORDER BY migration_name
    `;
    expect(migrations.map((m) => m.migration_name)).toEqual([
      "20261026180000_ww_v2_keeps_and_stage_grants",
      "20261102120000_ww_v2_keep_read_permits",
      "20261104193000_ww_v2_keep_read_one_active",
    ]);

    const fks = await db.$queryRaw<Array<{ constraint_name: string }>>`
      SELECT tc.constraint_name
      FROM information_schema.table_constraints tc
      WHERE tc.table_schema = 'public'
        AND tc.table_name IN ('ww_v2_keeps', 'ww_v2_keep_read_permits', 'ww_v2_stage_grants')
        AND tc.constraint_type = 'FOREIGN KEY'
    `;
    expect(fks).toEqual([]);
  });

  it("DB-02 empty permit → ordinary chat open", async () => {
    await db.conversation.create({
      data: { id: QA_CONV, userId: QA_OWNER },
    });
    const owner = await readKeepHistoryOwner(QA_CONV);
    expect(owner).toBeNull();
    const access = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", { method: "POST" }),
      QA_CONV
    );
    expect(access).toBe("open");
  });

  it("DB-03 permit + unauthorized bearer → deny", async () => {
    await db.$executeRaw`
      INSERT INTO "ww_v2_keep_read_permits"
        (id, user_id, conversation_id, keep_id, body_sha256, created_at, consumed_at)
      VALUES
        (${QA_PERMIT}, ${QA_OWNER}, ${QA_CONV}, ${QA_KEEP}, 'qa_sha_empty', CURRENT_TIMESTAMP, NULL)
    `;
    const owner = await readKeepHistoryOwner(QA_CONV);
    expect(owner).toBe(QA_OWNER);

    const noBearer = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", { method: "POST" }),
      QA_CONV
    );
    expect(noBearer).toBe("deny");

    const otherToken = signUserToken(QA_OTHER);
    const wrongBearer = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", {
        method: "POST",
        headers: { authorization: `Bearer ${otherToken}` },
      }),
      QA_CONV
    );
    expect(wrongBearer).toBe("deny");

    // Cookie must not elevate Keep access (bearer-only).
    const cookieOnly = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", {
        method: "POST",
        headers: { cookie: "session=anything" },
      }),
      QA_CONV
    );
    expect(cookieOnly).toBe("deny");
  });

  it("DB-04 permit + matching bearer → allow", async () => {
    const token = signUserToken(QA_OWNER);
    const access = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", {
        method: "POST",
        headers: { authorization: `Bearer ${token}` },
      }),
      QA_CONV
    );
    expect(access).toBe("allow");
  });

  it("DB-05 one-active uniqueness + consumed lifecycle", async () => {
    let secondInsertFailed = false;
    try {
      await db.$executeRaw`
        INSERT INTO "ww_v2_keep_read_permits"
          (id, user_id, conversation_id, keep_id, body_sha256, created_at, consumed_at)
        VALUES
          (${QA_PERMIT2}, ${QA_OWNER}, ${QA_CONV}, ${QA_KEEP}, 'qa_sha_dup', CURRENT_TIMESTAMP, NULL)
      `;
    } catch (error) {
      secondInsertFailed = true;
      expect(String(error)).toMatch(/unique|duplicate|23505|already exists/i);
    }
    expect(secondInsertFailed).toBe(true);

    await db.$executeRaw`
      UPDATE "ww_v2_keep_read_permits"
      SET consumed_at = CURRENT_TIMESTAMP
      WHERE id = ${QA_PERMIT}
    `;
    await db.$executeRaw`
      INSERT INTO "ww_v2_keep_read_permits"
        (id, user_id, conversation_id, keep_id, body_sha256, created_at, consumed_at)
      VALUES
        (${QA_PERMIT2}, ${QA_OWNER}, ${QA_CONV}, ${QA_KEEP}, 'qa_sha_after_consume', CURRENT_TIMESTAMP, NULL)
    `;
    const active = await db.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM "ww_v2_keep_read_permits"
      WHERE conversation_id = ${QA_CONV} AND consumed_at IS NULL
    `;
    expect(active).toHaveLength(1);
    expect(active[0]?.id).toBe(QA_PERMIT2);

    // Consumed still guards history (permitExists via any row).
    const owner = await readKeepHistoryOwner(QA_CONV);
    expect(owner).toBe(QA_OWNER);
  });

  it("DB-06 turn Keep dependency + persistence compatibility (no Provider)", async () => {
    // Same call site the turn route uses before model generation.
    const denied = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", { method: "POST" }),
      QA_CONV
    );
    expect(denied).toBe("deny");

    await db.conversation.create({
      data: { id: QA_CONV2, userId: QA_OWNER },
    });
    const open = await resolveKeepHistoryAccess(
      new Request("http://localhost/api/chat/turn", { method: "POST" }),
      QA_CONV2
    );
    expect(open).toBe("open");

    await db.message.create({
      data: {
        id: "qa_rc_iso_msg_20261203",
        conversationId: QA_CONV2,
        userId: QA_OWNER,
        role: "user",
        message: "qa synthetic persistence check",
      },
    });
    const messages = await db.message.findMany({ where: { conversationId: QA_CONV2 } });
    expect(messages).toHaveLength(1);
    expect(messages[0]?.message).toBe("qa synthetic persistence check");

    // Prove Keep path used real $queryRaw (not harness mock): owner join returns Conversation.userId.
    const raw = await db.$queryRaw<Array<{ owner_id: string }>>`
      SELECT c."userId" AS owner_id
      FROM "Conversation" c
      WHERE c.id = ${QA_CONV}
        AND EXISTS (
          SELECT 1 FROM ww_v2_keep_read_permits p WHERE p.conversation_id = c.id
        )
      LIMIT 1
    `;
    expect(raw[0]?.owner_id).toBe(QA_OWNER);
    expect(Prisma).toBeTruthy();
  });
});

describe.runIf(!enabled)("RC isolated Real-DB gate", () => {
  it("skips unless RC_ISOLATED_REAL_DB=1 (disposable Postgres required)", () => {
    expect(enabled).toBe(false);
  });
});
