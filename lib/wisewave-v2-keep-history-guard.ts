import { trustedUserIdFromBearer } from "@/lib/chat-identity";
import { keepHistoryAccess, type KeepHistoryAccess } from "@/lib/wisewave-v2-keep-read";
import { readKeepHistoryOwner } from "@/lib/wisewave-v2-keep-store";

/**
 * Owner bearer is required only when this conversation has any Keep permit row.
 * Consumed and removed permits still guard. The Keep-read flag is not consulted.
 */
export async function resolveKeepHistoryAccess(
  request: Request,
  conversationId: string
): Promise<KeepHistoryAccess> {
  const ownerId = await readKeepHistoryOwner(conversationId);
  return keepHistoryAccess({
    permitExists: ownerId !== null,
    bearerUserId: trustedUserIdFromBearer(request),
    ownerId,
  });
}
