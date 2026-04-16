import express from "express";
import { loginUser, logoutUser, forgotPassword, resetPassword } from "../controllers/authcontroller.js";
import { getProfile, updateProfile } from "../controllers/profilecontroller.js";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import { uploadUser } from "../middlewares/multer.js";

const userRouter = express.Router();

userRouter.post("/login", loginUser);
userRouter.post("/logout", authuser, authorize("admin", "petugas", "user"), logoutUser);
userRouter.post("/forgot-password", forgotPassword);
userRouter.post("/reset-password", resetPassword);
userRouter.get("/profile", authuser, authorize("admin", "petugas", "user"), getProfile);
userRouter.put("/profile", authuser, authorize("admin", "petugas", "user"), uploadUser.single("image"), updateProfile,);
userRouter.get("/me", authuser, authorize("admin", "petugas", "user"), getProfile);
userRouter.put("/me", authuser, authorize("admin", "petugas", "user"), uploadUser.single("image"), updateProfile);


export default userRouter;