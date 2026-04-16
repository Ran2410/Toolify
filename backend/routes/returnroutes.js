import express from "express";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import { uploadReturn } from "../middlewares/multer.js";
import {
  createReturn,
  listReturns,
  listMyReturns,
  getReturnById,
  createReturnByAdmin,
  updateReturnByAdmin,
  deleteReturnByAdmin,
  approveReturn,
  rejectReturn,
  resolveCompensation,
} from "../controllers/returncontroller.js";

const returnRouter = express.Router();

returnRouter.post( "/",authuser, authorize("user"), uploadReturn.single("photo"), createReturn);

returnRouter.get("/admin", authuser, authorize("admin"), listReturns);
returnRouter.get("/admin/:id", authuser, authorize("admin"), getReturnById);
returnRouter.post("/admin", authuser, authorize("admin"), uploadReturn.single("photo"), createReturnByAdmin);
returnRouter.put("/admin/:id", authuser, authorize("admin"), uploadReturn.single("photo"), updateReturnByAdmin);
returnRouter.delete("/admin/:id", authuser, authorize("admin"), deleteReturnByAdmin);

returnRouter.get("/", authuser, authorize("admin", "petugas"), listReturns);

returnRouter.get("/me", authuser, authorize("user"), listMyReturns);

returnRouter.post("/:id/approve", authuser, authorize("admin", "petugas"), approveReturn);
returnRouter.post("/:id/reject", authuser, authorize("admin", "petugas"), rejectReturn);
returnRouter.patch("/:id/compensation/:detailId/resolve", authuser, authorize("admin", "petugas"), resolveCompensation);

export default returnRouter;
