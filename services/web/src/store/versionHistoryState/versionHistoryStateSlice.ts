import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface VersionHistoryState {
  isVersionHistoryOpen: boolean;
}

const initialState: VersionHistoryState = {
  isVersionHistoryOpen: false,
};

export const versionHistoryStateSlice = createSlice({
  name: "versionHistoryState",
  initialState,
  reducers: {
    setVersionHistoryOpen(state, action: PayloadAction<boolean>) {
      state.isVersionHistoryOpen = action.payload;
    },
    toggleVersionHistoryOpen(state) {
      state.isVersionHistoryOpen = !state.isVersionHistoryOpen;
    },
  },
});

export const { setVersionHistoryOpen, toggleVersionHistoryOpen } =
  versionHistoryStateSlice.actions;

export default versionHistoryStateSlice.reducer;
