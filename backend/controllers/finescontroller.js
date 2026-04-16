import FinesModel from "../models/finesmodel.js";
import BorrowingModel from "../models/borrowingmodel.js";
import BorrowingDetailModel from "../models/borrowingdetailmodel.js";
import DetailItem from "../models/detailitemmodel.js";
import Items from "../models/itemsmodel.js";
import User from "../models/usermodel.js";
import { createLog } from "../utils/activityLogger.js";

export const listFines = async (req, res) => {
  try {
    const rows = await FinesModel.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
        {
          model: BorrowingModel,
          as: "borrowing",
          include: [
            {
              model: BorrowingDetailModel,
              as: "borrowing_details",
              include: [
                {
                  model: DetailItem,
                  as: "detailItem",
                  include: [{ model: Items, as: "item", attributes: ["id", "name", "image"] }],
                },
              ],
            },
          ],
        },
      ],
    });
    return res.json({ success: true, message: "Berhasil", data: rows });
  } catch (error) {
    console.error("listFines error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

export const markFinePaid = async (req, res) => {
  try {
    const { id } = req.params;
    const fine = await FinesModel.findByPk(id);
    if (!fine) return res.status(404).json({ success: false, message: "Denda tidak ditemukan", data: null });
    if (fine.status === "dibayar")
      return res.status(400).json({ success: false, message: "Denda sudah berstatus dibayar", data: null });

    fine.status = "dibayar";
    await fine.save();

    await createLog({
      id_user: req.user?.id,
      action: "UPDATE",
      entity: "Fine",
      entity_id: fine.id,
      description: `Denda #${fine.id} (id_borrowing: ${fine.id_borrowing}) ditandai lunas`,
    });

    return res.json({ success: true, message: "Denda berhasil ditandai lunas", data: fine });
  } catch (error) {
    console.error("markFinePaid error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};
