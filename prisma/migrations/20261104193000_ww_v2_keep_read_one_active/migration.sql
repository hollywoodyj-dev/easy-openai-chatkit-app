-- One active attachment per user and conversation.
-- Older duplicate active rows are ended so the unique index can be created.
-- This does not read or copy Keep text.

UPDATE "ww_v2_keep_read_permits" AS older
SET "consumed_at" = CURRENT_TIMESTAMP
WHERE older."consumed_at" IS NULL
  AND EXISTS (
    SELECT 1
    FROM "ww_v2_keep_read_permits" AS newer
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
