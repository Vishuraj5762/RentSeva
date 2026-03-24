// routes/worker.route.js
import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import {
  createWorkerProfile,
  getMyWorkerProfile
} from "../controllers/worker.controller.js";

const workerRouter = express.Router();

// multiple files upload kar sakte hai
workerRouter.post(
  "/create",
  isAuth,
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "aadhar", maxCount: 1 }
  ]),
  createWorkerProfile
);

workerRouter.get("/me", isAuth, getMyWorkerProfile);

export default workerRouter;