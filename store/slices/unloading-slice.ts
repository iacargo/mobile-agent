import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * Container unloading (ICMA-20 and sub-tasks), mock version.
 *
 * Every write is an operation with a client-generated unique id, so replays are
 * idempotent. Operations start "pending" (local) and become "confirmed" once the
 * (mock) server acknowledges them. The server will be the source of truth when
 * the API is connected.
 */

export type SyncState = "pending" | "confirmed" | "rejected";

export type FinalLineState = "complete" | "partial" | "absent";

export type UnloadingOp =
  | { kind: "receive"; quantity: number }
  | { kind: "bale"; previous: string; value: string }
  | { kind: "client"; previous: { id: string; name: string }; value: { id: string; name: string } }
  | { kind: "cbm"; previous: number; value: number };

export type UnloadingOperation = UnloadingOp & {
  id: string;
  lineId: string;
  author: string;
  at: string;
  sync: SyncState;
};

export interface UnloadingLine {
  id: string;
  code: string;
  designation: string;
  baleNumber: string;
  clientId: string;
  clientName: string;
  expectedQty: number;
  /** Declared/loaded CBM at origin. Never recalculated (ICMA-26). */
  cbmOrigin: number;
  /** Only differs from cbmOrigin after an explicit, permitted and traced edit. */
  cbmCurrent: number;
}

export interface UnloadingSession {
  groupageId: string;
  status: "active" | "closed";
  startedAt: string;
  startedBy: string;
  closedAt?: string;
  closedBy?: string;
  reopenings: { at: string; by: string; reason: string }[];
  lineOrder: string[];
  lines: Record<string, UnloadingLine>;
  operations: UnloadingOperation[];
  /** Explicit final state per line, set only at closure (ICMA-27). */
  finalStates?: Record<string, FinalLineState>;
}

interface UnloadingState {
  /** Simulated connectivity, until a real network/sync layer exists. */
  online: boolean;
  sessions: Record<string, UnloadingSession>;
}

const initialState: UnloadingState = {
  online: true,
  sessions: {},
};

export function receivedQty(session: UnloadingSession, lineId: string) {
  return session.operations
    .filter((op) => op.lineId === lineId && op.kind === "receive" && op.sync !== "rejected")
    .reduce((sum, op) => sum + (op.kind === "receive" ? op.quantity : 0), 0);
}

export function pendingOps(session: UnloadingSession) {
  return session.operations.filter((op) => op.sync === "pending");
}

const unloadingSlice = createSlice({
  name: "unloading",
  initialState,
  reducers: {
    setOnline: (state, action: PayloadAction<boolean>) => {
      state.online = action.payload;
    },

    /** Server-confirmed activation. A second activation of an active session is ignored. */
    sessionStarted: (
      state,
      action: PayloadAction<{ groupageId: string; lines: UnloadingLine[]; by: string; at: string }>
    ) => {
      const { groupageId, lines, by, at } = action.payload;
      if (state.sessions[groupageId]) return;
      state.sessions[groupageId] = {
        groupageId,
        status: "active",
        startedAt: at,
        startedBy: by,
        reopenings: [],
        lineOrder: lines.map((line) => line.id),
        lines: Object.fromEntries(lines.map((line) => [line.id, line])),
        operations: [],
      };
    },

    /** Records a local operation. Duplicate ids, closed sessions and over-receipts are refused. */
    operationRecorded: (state, action: PayloadAction<{ groupageId: string; operation: UnloadingOperation }>) => {
      const { groupageId, operation } = action.payload;
      const session = state.sessions[groupageId];
      if (!session || session.status !== "active") return;
      if (session.operations.some((op) => op.id === operation.id)) return;
      const line = session.lines[operation.lineId];
      if (!line) return;

      switch (operation.kind) {
        case "receive": {
          const remaining = line.expectedQty - receivedQty(session, line.id);
          if (!Number.isInteger(operation.quantity) || operation.quantity <= 0 || operation.quantity > remaining) return;
          break;
        }
        case "bale":
          line.baleNumber = operation.value;
          break;
        case "client":
          line.clientId = operation.value.id;
          line.clientName = operation.value.name;
          break;
        case "cbm":
          line.cbmCurrent = operation.value;
          break;
      }
      session.operations.push(operation);
    },

    /** Mock server acknowledgement of pending operations. */
    operationsConfirmed: (state, action: PayloadAction<{ groupageId: string; ids: string[] }>) => {
      const session = state.sessions[action.payload.groupageId];
      if (!session) return;
      for (const op of session.operations) {
        if (op.sync === "pending" && action.payload.ids.includes(op.id)) op.sync = "confirmed";
      }
    },

    /** Server-confirmed closure; refused while operations are pending. */
    sessionClosed: (
      state,
      action: PayloadAction<{ groupageId: string; by: string; at: string; finalStates: Record<string, FinalLineState> }>
    ) => {
      const { groupageId, by, at, finalStates } = action.payload;
      const session = state.sessions[groupageId];
      if (!session || session.status !== "active" || pendingOps(session).length > 0) return;
      session.status = "closed";
      session.closedAt = at;
      session.closedBy = by;
      session.finalStates = finalStates;
    },

    /** Exceptional same-day reopening (ICMA-32); history and data are kept. */
    sessionReopened: (state, action: PayloadAction<{ groupageId: string; by: string; at: string; reason: string }>) => {
      const { groupageId, by, at, reason } = action.payload;
      const session = state.sessions[groupageId];
      if (!session || session.status !== "closed") return;
      session.status = "active";
      session.finalStates = undefined;
      session.reopenings.push({ at, by, reason });
    },
  },
});

export const { setOnline, sessionStarted, operationRecorded, operationsConfirmed, sessionClosed, sessionReopened } =
  unloadingSlice.actions;
export default unloadingSlice.reducer;
