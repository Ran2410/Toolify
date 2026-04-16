import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardcontroller.js";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";

const dashboardRouter = Router();

dashboardRouter.get("/stats", authuser, authorize("admin", "petugas"), getDashboardStats);

export default dashboardRouter;
