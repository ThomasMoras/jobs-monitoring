import { createAsyncThunk } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { fetchCount } from "./jobsApi";

export interface JobState {
  title: string;
  description: string;
  status: string;
}

const initialState: JobState = {
  title: "",
  description: "",
  status: "",
};

export const jobSlice = createSlice({
  name: "job",
  initialState,
  reducers: {
    updateTitle: (state, action: PayloadAction<string>) => {
      state.title = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateTitleAsync.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateTitleAsync.fulfilled, (state, action) => {
        state.status = "idle";
        state.title += action.payload;
      })
      .addCase(updateTitleAsync.rejected, (state) => {
        state.status = "failed";
      });
  },
});

export const updateTitleAsync = createAsyncThunk(
  "job/fetchCount",
  async (amount: number) => {
    const response = await fetchCount(amount);
    // The value we return becomes the `fulfilled` action payload
    return response.data;
  }
);

export const { updateTitle } = jobSlice.actions;
export default jobSlice.reducer;
