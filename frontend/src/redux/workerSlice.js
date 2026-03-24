import { createSlice } from "@reduxjs/toolkit";
const workerSlice = createSlice({
  name: "worker",
  initialState: {
    workerData: null
  },
  reducers: {
    setWorkerData: (state, action) => {
      state.workerData = action.payload;
    }
  }
});

export const { setWorkerData } = workerSlice.actions;
export default workerSlice.reducer;