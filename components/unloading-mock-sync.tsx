import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { operationsConfirmed, pendingOps } from "@/store/slices/unloading-slice";

/** Latency of the simulated server acknowledgement. */
const ACK_DELAY_MS = 600;

/**
 * Simulated server for unloading operations: while online, pending operations
 * are acknowledged after a short delay; while offline they wait in the queue
 * and are flushed on reconnection. Replace with the real sync API (ICMA-29/30).
 */
export function UnloadingMockSync() {
  const dispatch = useAppDispatch();
  const online = useAppSelector((state) => state.unloading.online);
  const sessions = useAppSelector((state) => state.unloading.sessions);

  useEffect(() => {
    if (!online) return;
    const timers = Object.values(sessions)
      .map((session) => ({ groupageId: session.groupageId, ids: pendingOps(session).map((op) => op.id) }))
      .filter((batch) => batch.ids.length > 0)
      .map((batch) => setTimeout(() => dispatch(operationsConfirmed(batch)), ACK_DELAY_MS));
    return () => timers.forEach(clearTimeout);
  }, [dispatch, online, sessions]);

  return null;
}
