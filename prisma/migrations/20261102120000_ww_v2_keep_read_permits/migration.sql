-- One-time server permit for a selected Keep read.
-- Stores a hash of the reviewed text, not a second copy of the Keep.
-- A row is consumed once. Replay, edit, and deletion cannot reuse it.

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
