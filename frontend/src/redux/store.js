import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./userSlice"
import ownerSlice from "./ownerSlice"
import workSlice from "./workSlice";
import workerSlice from "./workerSlice";

export const store=configureStore({
    reducer:{
        user:userSlice,
        owner:ownerSlice,
        work: workSlice,
        worker:workerSlice
    }
})