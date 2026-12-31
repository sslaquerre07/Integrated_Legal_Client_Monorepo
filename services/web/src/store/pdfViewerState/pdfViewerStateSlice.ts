import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PdfViewerState {
  pageNumber: number | null;
  isCommentPageOpen: boolean;
  isVersionHistoryOpen: boolean;
}

const initialState: PdfViewerState = {
  pageNumber: null,
  isCommentPageOpen: false,
  isVersionHistoryOpen: false,
};

export const pdfViewerStateSlice = createSlice({
  name: "pdfViewerState",
  initialState,
  reducers: {
    setPageNumber(state, action: PayloadAction<number>) {
      state.pageNumber = action.payload;
    },
    setCommentPageOpen(state, action: PayloadAction<boolean>) {
      state.isCommentPageOpen = action.payload;
    },
    toggleCommentPageOpen(state) {
      state.isCommentPageOpen = !state.isCommentPageOpen;
      state.isVersionHistoryOpen = false;
    },
    setVersionHistoryOpen(state, action: PayloadAction<boolean>) {
      state.isVersionHistoryOpen = action.payload;
    },
    toggleVersionHistoryOpen(state) {
      state.isVersionHistoryOpen = !state.isVersionHistoryOpen;
      state.isCommentPageOpen = false;
    },
  },
});

export const {
  setPageNumber,
  setCommentPageOpen,
  toggleCommentPageOpen,
  setVersionHistoryOpen,
  toggleVersionHistoryOpen,
} = pdfViewerStateSlice.actions;

export default pdfViewerStateSlice.reducer;
