import { configureStore } from "@reduxjs/toolkit";
import versionHistoryStateReducer from "./versionHistoryState/versionHistoryStateSlice";
import { baseApi } from "./baseApi";

export const makeStore = () =>
  configureStore({
    reducer: {
      versionHistoryState: versionHistoryStateReducer,
      [baseApi.reducerPath]: baseApi.reducer,
    },

    middleware: (getDefaultMiddleware) => {
      return getDefaultMiddleware().concat(baseApi.middleware);
    },
  });

// Create store that this app will use
export const store = makeStore();

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
