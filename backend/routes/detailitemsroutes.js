import express from "express";
import { createDetailItem, deleteDetailItem, generateDetailItems, listDetailPerItem, updateDetailItem,
} from "../controllers/detailitemscontroller.js";
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";

const detailItemsRouter = express.Router();

detailItemsRouter.post("/", authuser, authorize("admin", "petugas"), createDetailItem);
detailItemsRouter.post("/generate", authuser, authorize("admin", "petugas"), generateDetailItems);
detailItemsRouter.get("/item/:id_item", authuser, authorize("admin", "petugas"), listDetailPerItem);
detailItemsRouter.put("/:id", authuser, authorize("admin", "petugas"), updateDetailItem);
detailItemsRouter.delete("/:id", authuser, authorize("admin", "petugas"), deleteDetailItem);

export default detailItemsRouter;