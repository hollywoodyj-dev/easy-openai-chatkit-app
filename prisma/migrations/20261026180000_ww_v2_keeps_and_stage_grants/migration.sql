-- Wisewave 2.0 user-confirmed keeps and stage grants.
-- Separate from Conversation, Message, Thread, Insight, and Subscription.
-- Apply only when the Founder asks for this migration. Do not treat existing
-- PayPal, App Store, or Google Play rows as these grants.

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
