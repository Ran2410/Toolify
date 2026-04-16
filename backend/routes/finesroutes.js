import express from "express";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import { listFines, markFinePaid } from "../controllers/finescontroller.js";

const finesRouter = express.Router();

finesRouter.get("/", authuser, authorize("admin", "petugas"), listFines);
finesRouter.patch("/:id/pay", authuser, authorize("admin", "petugas"), markFinePaid);

export default finesRouter;
