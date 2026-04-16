import express from "express";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import { uploadUser } from "../middlewares/multer.js";
import {createUser, listUsers, getUserById, updateUser, deleteUser } from "../controllers/usercontroller.js";

const userRouter = express.Router();

userRouter.get("/", authuser, authorize("admin"), listUsers);
userRouter.get("/:id", authuser, authorize("admin"), getUserById);
userRouter.post("/", authuser, authorize("admin"), uploadUser.single("image"), createUser);
userRouter.put("/:id", authuser, authorize("admin"), uploadUser.single("image"), updateUser);
userRouter.delete("/:id", authuser, authorize("admin"), deleteUser);

export default userRouter;
