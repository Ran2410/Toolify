import express from "express";
import { createItem, listItems, updateItems, deleteItem } from "../controllers/itemscontroller.js"
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";
import uploadItem from "../middlewares/multer.js";

const itemsRouter = express.Router();

itemsRouter.post("/",authuser, authorize("admin", "petugas"), uploadItem.single("image"), createItem);
itemsRouter.get("/", listItems);
itemsRouter.put("/:id", authuser, authorize("admin", "petugas"), uploadItem.single("image"), updateItems);
itemsRouter.delete("/:id", authuser, authorize("admin", "petugas"), deleteItem);

export default itemsRouter;