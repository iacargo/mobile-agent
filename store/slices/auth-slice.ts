import { createSlice } from "@reduxjs/toolkit";

interface AuthState {
  name: string;
  cid: string;
  avatarUrl: string | null;
}

const initialState: AuthState = {
  name: "Jean Dupont",
  cid: "CID-004821",
  avatarUrl: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: () => initialState,
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
