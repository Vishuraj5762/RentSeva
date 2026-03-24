import { createSlice } from "@reduxjs/toolkit";
const workSlice = createSlice({
  name: "work",
  initialState: {
    works: []
  },
  reducers: {
    setWorks: (state, action) => {
      state.works = action.payload;
    }
  }
});

export const { setWorks } = workSlice.actions;
export default workSlice.reducer;