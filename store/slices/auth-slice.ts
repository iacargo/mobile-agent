import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type Role = "commercial" | "dechargeur";

/**
 * Fine-grained permissions, distinct from roles. The server stays the source of
 * truth: these flags only drive what the UI shows.
 */
export interface Permissions {
  /** Record the physical exit of parcels (ICMA-33). */
  parcelExit: boolean;
  /** Explicitly change a parcel CBM during unloading (ICMA-26). Off by default. */
  editCbm: boolean;
  /** Reopen an unloading on the day it was closed (ICMA-32). Off by default. */
  reopenUnloading: boolean;
}

interface AuthState {
  name: string;
  cid: string;
  avatarUrl: string | null;
  roles: Role[];
  permissions: Permissions;
}

const initialState: AuthState = {
  name: "Jean Dupont",
  cid: "CID-004821",
  avatarUrl: null,
  roles: ["commercial", "dechargeur"],
  permissions: {
    parcelExit: true,
    editCbm: false,
    reopenUnloading: false,
  },
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: () => initialState,
    /** Demo only, until roles come from the auth API. */
    toggleRole: (state, action: PayloadAction<Role>) => {
      const role = action.payload;
      state.roles = state.roles.includes(role)
        ? state.roles.filter((item) => item !== role)
        : [...state.roles, role];
    },
    /** Demo only, until permissions come from the auth API. */
    togglePermission: (state, action: PayloadAction<keyof Permissions>) => {
      state.permissions[action.payload] = !state.permissions[action.payload];
    },
  },
});

export const { logout, toggleRole, togglePermission } = authSlice.actions;
export default authSlice.reducer;
