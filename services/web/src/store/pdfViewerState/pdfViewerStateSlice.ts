import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface PdfViewerState {
  pageNumber: number | null;
  isCommentPageOpen: boolean;
}

const initialState: PdfViewerState = {
  pageNumber: null,
  isCommentPageOpen: false,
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
    },
  },
});

export const {
  setPageNumber,
  setCommentPageOpen,
  toggleCommentPageOpen,
} = pdfViewerStateSlice.actions;

export default pdfViewerStateSlice.reducer;
