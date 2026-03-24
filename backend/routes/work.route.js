import express from "express";
import isAuth from "../middlewares/isAuth.js";
import { upload } from "../middlewares/multer.js";
import { 
  createWork, 
  getMyWorks, 
  getAllWorks,
  markWorkerCompleted,
  markUserCompleted
} from "../controllers/work.controller.js";

const workRouter = express.Router();

workRouter.post("/create", isAuth, upload.single("media"), createWork);
workRouter.get("/my", isAuth, getMyWorks);
workRouter.get("/all", isAuth, getAllWorks);
workRouter.put("/:workId/worker-complete", isAuth, markWorkerCompleted);
workRouter.put("/:workId/user-complete", isAuth, markUserCompleted);

export default workRouter;