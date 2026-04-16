import express from "express";
import { createBorrowing, listBorrowings, listMyBorrowings, getMyBorrowingById, listMyFines, getBorrowingById, createBorrowingByAdmin, updateBorrowingByAdmin, deleteBorrowingByAdmin, approveBorrowing, rejectBorrowing,
} from "../controllers/borrowingcontroller.js"
import authuser from "../middlewares/authuser.js";
import authorize from "../middlewares/authorize.js";

const borrowingRouter = express.Router();

borrowingRouter.post("/", authuser, authorize("user"), createBorrowing);

borrowingRouter.get("/me/fines", authuser, authorize("user"), listMyFines);
borrowingRouter.get("/me/:id", authuser, authorize("user"), getMyBorrowingById);
borrowingRouter.get("/me", authuser, authorize("user"), listMyBorrowings);

borrowingRouter.get("/admin", authuser, authorize("admin"), listBorrowings);
borrowingRouter.get("/admin/:id", authuser, authorize("admin"), getBorrowingById);
borrowingRouter.post("/admin", authuser, authorize("admin"), createBorrowingByAdmin);
borrowingRouter.put("/admin/:id", authuser, authorize("admin"), updateBorrowingByAdmin);
borrowingRouter.delete("/admin/:id", authuser, authorize("admin"), deleteBorrowingByAdmin);

borrowingRouter.get("/", authuser, authorize("admin", "petugas"), listBorrowings);
borrowingRouter.post("/:id/approve", authuser, authorize("admin", "petugas"), approveBorrowing);
borrowingRouter.post("/:id/reject", authuser, authorize("admin", "petugas"), rejectBorrowing);

export default borrowingRouter;