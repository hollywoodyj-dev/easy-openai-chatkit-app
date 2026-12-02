import { randomUUID } from "crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { KeepKind } from "@/lib/wisewave-v2-keeps";
import { hashKeepBody, keepReadSentFragment } from "@/lib/wisewave-v2-keep-read";

export class KeepReadConflict extends Error {
  constructor() {
    super("keep_read_conflict");
    this.name = "KeepReadConflict";
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const record = error as { code?: string; meta?: { code?: string }; message?: string };
  if (record.code === "P2002" || record.code === "23505") return true;
  if (record.meta?.code === "23505") return true;
  return typeof record.message === "string" && record.message.includes("23505");
}

export type StoredKeep = {
  id: string;
  kind: string;
  status: string;
  body: string;
};

export async function readActiveGrantStage(userId: string): Promise<number | null> {
  const rows = await prisma.$queryRaw<Array<{ stage: number; status: string }>>`
    SELECT stage, status
    FROM ww_v2_stage_grants
    WHERE user_id = ${userId}
    LIMIT 1
  `;
  const grant = rows[0];
  if (!grant || grant.status !== "active") return null;
  if (grant.stage === 2 || grant.stage === 3) return grant.stage;
  return null;
}

export async function listOpenKeeps(userId: string): Promise<StoredKeep[]> {
  return prisma.$queryRaw<StoredKeep[]>`
    SELECT id, kind, status, body
    FROM ww_v2_keeps
    WHERE user_id = ${userId}
      AND deleted_at IS NULL
      AND status IN ('draft', 'confirmed')
    ORDER BY created_at DESC
    LIMIT 40
  `;
}

export async function readOwnedConfirmedKeep(userId: string, id: string): Promise<StoredKeep | null> {
  const keepId = id.trim();
  if (!keepId) return null;
  const rows = await prisma.$queryRaw<StoredKeep[]>`
    SELECT id, kind, status, body
    FROM ww_v2_keeps
    WHERE id = ${keepId}
      AND user_id = ${userId}
      AND deleted_at IS NULL
      AND status = 'confirmed'
    LIMIT 1
  `;
  return rows[0] ?? null;
}

export async function issueKeepReadPermit(args: {
  userId: string;
  conversationId: string;
  keepId: string;
  body: string;
}): Promise<string> {
  const fragment = keepReadSentFragment(args.body);
  const insertOnce = async () => {
    const id = randomUUID();
    const bodySha256 = hashKeepBody(fragment);
    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`
        UPDATE ww_v2_keep_read_permits
        SET consumed_at = CURRENT_TIMESTAMP
        WHERE user_id = ${args.userId}
          AND conversation_id = ${args.conversationId}
          AND consumed_at IS NULL
      `;
      await tx.$executeRaw`
        INSERT INTO ww_v2_keep_read_permits
          (id, user_id, conversation_id, keep_id, body_sha256, created_at)
        VALUES
          (${id}, ${args.userId}, ${args.conversationId}, ${args.keepId}, ${bodySha256}, CURRENT_TIMESTAMP)
      `;
    });
    return id;
  };
  try {
    return await insertOnce();
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
    try {
      return await insertOnce();
    } catch (retryError) {
      if (isUniqueViolation(retryError)) throw new KeepReadConflict();
      throw retryError;
    }
  }
}

/** Any permit row, including one whose consumed_at is set. Does not read message text. */
export async function readKeepHistoryOwner(conversationId: string): Promise<string | null> {
  const rows = await prisma.$queryRaw<Array<{ owner_id: string }>>`
    SELECT c."userId" AS owner_id
    FROM "Conversation" c
    WHERE c.id = ${conversationId}
      AND EXISTS (
        SELECT 1
        FROM ww_v2_keep_read_permits p
        WHERE p.conversation_id = c.id
      )
    LIMIT 1
  `;
  return rows[0]?.owner_id ?? null;
}

/** Ids that have any permit row, including after Remove. Does not read message text. */
export async function readKeepHistoryGuardedOwners(
  conversationIds: readonly string[]
): Promise<Map<string, string>> {
  const ids = [...new Set(conversationIds.map((id) => id.trim()).filter((id) => id.length > 0))];
  if (ids.length === 0) return new Map();
  const rows = await prisma.$queryRaw<Array<{ conversation_id: string; owner_id: string }>>`
    SELECT c.id AS conversation_id, c."userId" AS owner_id
    FROM "Conversation" c
    WHERE c.id IN (${Prisma.join(ids)})
      AND EXISTS (
        SELECT 1
        FROM ww_v2_keep_read_permits p
        WHERE p.conversation_id = c.id
      )
  `;
  return new Map(rows.map((row) => [row.conversation_id, row.owner_id]));
}

export async function readActiveKeepAttachment(
  userId: string,
  conversationId: string
): Promise<{ permitId: string; keepId: string; bodySha256: string } | null> {
  const rows = await prisma.$queryRaw<Array<{ id: string; keep_id: string; body_sha256: string }>>`
    SELECT id, keep_id, body_sha256
    FROM ww_v2_keep_read_permits
    WHERE user_id = ${userId}
      AND conversation_id = ${conversationId}
      AND consumed_at IS NULL
    ORDER BY created_at DESC
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;
  return { permitId: row.id, keepId: row.keep_id, bodySha256: row.body_sha256 };
}

export async function releaseConversationKeepAttachments(
  userId: string,
  conversationId: string
): Promise<void> {
  await prisma.$executeRaw`
    UPDATE ww_v2_keep_read_permits
    SET consumed_at = CURRENT_TIMESTAMP
    WHERE user_id = ${userId}
      AND conversation_id = ${conversationId}
      AND consumed_at IS NULL
  `;
}

export async function releaseKeepAttachment(permitId: string, userId: string): Promise<void> {
  const rows = await prisma.$queryRaw<Array<{ conversation_id: string }>>`
    SELECT conversation_id
    FROM ww_v2_keep_read_permits
    WHERE id = ${permitId}
      AND user_id = ${userId}
    LIMIT 1
  `;
  const conversationId = rows[0]?.conversation_id;
  if (!conversationId) return;
  await releaseConversationKeepAttachments(userId, conversationId);
}

export async function consumeKeepReadPermit(args: {
  permitId: string;
  userId: string;
  conversationId: string;
}): Promise<{ keepId: string; bodySha256: string } | null> {
  const rows = await prisma.$queryRaw<Array<{ keep_id: string; body_sha256: string }>>`
    UPDATE ww_v2_keep_read_permits
    SET consumed_at = CURRENT_TIMESTAMP
    WHERE id = ${args.permitId}
      AND user_id = ${args.userId}
      AND conversation_id = ${args.conversationId}
      AND consumed_at IS NULL
    RETURNING keep_id, body_sha256
  `;
  const row = rows[0];
  if (!row) return null;
  return { keepId: row.keep_id, bodySha256: row.body_sha256 };
}

export async function confirmNewKeep(userId: string, kind: KeepKind, body: string): Promise<StoredKeep> {
  const id = randomUUID();
  await prisma.$executeRaw`
    INSERT INTO ww_v2_keeps (id, user_id, kind, status, body, created_at, confirmed_at)
    VALUES (${id}, ${userId}, ${kind}, 'confirmed', ${body}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
  `;
  return { id, kind, status: "confirmed", body };
}

export async function confirmExistingKeep(userId: string, id: string, body: string): Promise<StoredKeep | null> {
  const rows = await prisma.$queryRaw<StoredKeep[]>`
    SELECT id, kind, status, body
    FROM ww_v2_keeps
    WHERE id = ${id} AND user_id = ${userId} AND deleted_at IS NULL
    LIMIT 1
  `;
  const existing = rows[0];
  if (!existing) return null;
  await prisma.$executeRaw`
    UPDATE ww_v2_keeps
    SET status = 'confirmed', body = ${body}, confirmed_at = CURRENT_TIMESTAMP, deleted_at = NULL
    WHERE id = ${id} AND user_id = ${userId}
  `;
  return { ...existing, status: "confirmed", body };
}

export async function rejectOrDeleteKeep(
  userId: string,
  id: string,
  action: "reject" | "delete"
): Promise<boolean> {
  const count =
    action === "reject"
      ? await prisma.$executeRaw`
          UPDATE ww_v2_keeps
          SET status = 'rejected'
          WHERE id = ${id} AND user_id = ${userId}
        `
      : await prisma.$executeRaw`
          UPDATE ww_v2_keeps
          SET deleted_at = CURRENT_TIMESTAMP
          WHERE id = ${id} AND user_id = ${userId}
        `;
  return count > 0;
}
