import express from "express";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import { listActivityLogs } from "../controllers/activitylogcontroller.js";

const activityLogRouter = express.Router();

activityLogRouter.get("/", authuser, authorize("admin"), listActivityLogs);

export default activityLogRouter;
