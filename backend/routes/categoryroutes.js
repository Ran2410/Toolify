import express from "express";
import { createCategory, listCategories, updateCategory, deleteCategory } from "../controllers/categorycontroller.js"
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";

const categoryRouter = express.Router();

categoryRouter.post("/", authuser, authorize("admin"), createCategory);
categoryRouter.get("/", listCategories);
categoryRouter.put("/:id", authuser, authorize("admin"), updateCategory);
categoryRouter.delete("/:id", authuser, authorize("admin"), deleteCategory);

export default categoryRouter;