import BorrowingDetailModel from "../models/borrowingdetailmodel.js";
import Borrowing from "../models/borrowingmodel.js";
import DetailItem from "../models/detailitemmodel.js";
import Items from "../models/itemsmodel.js";
import ReturnModel from "../models/returnmodel.js";
import ReturnDetailModel from "../models/returndetailmodel.js";
import FinesModel from "../models/finesmodel.js";
import User from "../models/usermodel.js";
import sequelize from "../configs/postgresql.js";
import { Op } from "sequelize";
import { createLog } from "../utils/activityLogger.js";

const createBorrowing = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user?.id;
    const { id_item, due_date } = req.body;

    if (!userId) {
      await t.rollback();
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
        data: null,
      });
    }

    if (!id_item) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "id_item wajib diisi",
        data: null,
      });
    }

    if (!due_date || isNaN(Date.parse(due_date))) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "due_date wajib diisi dengan format tanggal yang valid",
        data: null,
      });
    }

    const active = await Borrowing.findOne({
      where: {
        id_user: userId,
        status: { [Op.in]: ["menunggu", "disetujui"] },
      },
      transaction: t,
    });

    if (active) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Anda memiliki peminjaman aktif yang belum selesai",
        data: null,
      });
    }

    const unpaidFine = await FinesModel.findOne({
      where: { id_user: userId, status: "belum_dibayar" },
      transaction: t,
    });

    if (unpaidFine) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Anda memiliki denda yang belum lunas. Selesaikan pembayaran denda terlebih dahulu sebelum membuat peminjaman baru.",
        data: null,
      });
    }

    const pendingCompensation = await ReturnDetailModel.findOne({
      where: { compensation_status: "menunggu" },
      include: [
        {
          model: ReturnModel,
          as: "returned",
          where: { id_user: userId },
          required: true,
          attributes: [],
        },
      ],
      transaction: t,
    });

    if (pendingCompensation) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Anda masih memiliki kewajiban kompensasi barang yang belum diselesaikan. Selesaikan kompensasi terlebih dahulu sebelum membuat peminjaman baru.",
        data: null,
      });
    }

    const availableUnit = await DetailItem.findOne({
      where: { id_item, status: "tersedia" },
      transaction: t,
    });

    if (!availableUnit) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Tidak ada unit yang tersedia untuk barang ini",
        data: null,
      });
    }

    const borrowing = await Borrowing.create(
      {
        id_user: userId,
        borrowed_at: new Date(),
        returned_at: null,
        due_date: new Date(due_date),
        status: "menunggu",
      },
      { transaction: t },
    );

    await BorrowingDetailModel.create(
      { id_borrowing: borrowing.id, id_detail_item: availableUnit.id },
      { transaction: t },
    );

    await t.commit();

    return res.status(201).json({
      success: true,
      message: "Peminjaman berhasil dibuat",
      data: borrowing,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Create borrowing error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const getBorrowingById = async (req, res) => {
  try {
    const borrowing = await Borrowing.findByPk(req.params.id, {
      include: [
        {
          model: BorrowingDetailModel,
          as: "borrowing_details",
          include: [{ model: DetailItem, as: "detailItem" }],
        },
      ],
    });

    if (!borrowing) {
      return res.status(404).json({
        success: false,
        message: "Peminjaman tidak ditemukan",
        data: null,
      });
    }

    return res.json({
      success: true,
      message: "Berhasil mengambil detail peminjaman",
      data: borrowing,
    });
  } catch (error) {
    console.log("Get borrowing by id error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const createBorrowingByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const userId = Number.parseInt(String(req.body?.id_user), 10);
    const { detail_items_ids, due_date } = req.body;

    if (!userId || !Array.isArray(detail_items_ids) || detail_items_ids.length === 0 || !due_date || isNaN(Date.parse(due_date))) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "id_user, detail_items_ids, dan due_date wajib diisi dengan benar",
        data: null,
      });
    }
    if (detail_items_ids.length > 1) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Hanya dapat meminjam 1 barang dalam satu waktu",
        data: null,
      });
    }

    const active = await Borrowing.findOne({
      where: {
        id_user: userId,
        status: { [Op.in]: ["menunggu", "disetujui"] },
      },
      transaction: t,
    });

    if (active) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "User memiliki peminjaman aktif yang belum selesai",
        data: null,
      });
    }

    const units = await DetailItem.findAll({
      where: { id: { [Op.in]: detail_items_ids }, status: "tersedia" },
      transaction: t,
    });

    if (units.length !== detail_items_ids.length) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Beberapa detail barang tidak tersedia untuk dipinjam",
        data: null,
      });
    }

    const borrowing = await Borrowing.create(
      {
        id_user: userId,
        borrowed_at: new Date(),
        returned_at: null,
        due_date: new Date(due_date),
        status: "menunggu",
      },
      { transaction: t },
    );

    await BorrowingDetailModel.bulkCreate(
      detail_items_ids.map((id) => ({
        id_borrowing: borrowing.id,
        id_detail_item: id,
      })),
      { transaction: t },
    );
    

    await t.commit();

    return res.status(201).json({
      success: true,
      message: "Peminjaman admin berhasil dibuat",
      data: borrowing,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Create borrowing by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const listBorrowings = async (req, res) => {
  try {
    const rows = await Borrowing.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name"],
        },
        {
          model: BorrowingDetailModel,
          as: "borrowing_details",
          include: [
            {
              model: DetailItem,
              as: "detailItem",
            },
          ],
        },
      ],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data peminjaman",
      data: rows,
    });
  } catch (error) {
    console.log("List borrowings error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listMyBorrowings = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
        data: null,
      });
    }

    const rows = await Borrowing.findAll({
      where: { id_user: userId },
      order: [["createdAt", "DESC"]],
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
        {
          model: ReturnModel,
          as: "returned",
          attributes: ["id", "status"],
          required: false,
        },
      ],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data peminjaman anda",
      data: rows,
    });
  } catch (error) {
    console.log("List my borrowings error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const approveBorrowing = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { id } = req.params;

    const borrowing = await Borrowing.findByPk(id, {
      include: [{ model: BorrowingDetailModel, as: "borrowing_details" }],
      transaction: t,
    });

    if (!borrowing) {
      await t.rollback();
      return res.json({
        success: false,
        message: "Peminjaman tidak ditemukan",
        data: null,
      });
    }

    if (borrowing.status !== "menunggu") {
      await t.rollback();
      return res
        .status(400)
        .json({
          success: false,
          message: "Peminjaman tidak dalam status menunggu",
          data: null,
        });
    }

    const unitIds = borrowing.borrowing_details?.map((d) => d.id_detail_item) ?? [];

    if (unitIds.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Detail peminjaman tidak ditemukan",
        data: null,
      });
    }

    const unitRows = await DetailItem.findAll({
      where: { id: { [Op.in]: unitIds } },
      attributes: ["id", "id_item"],
      transaction: t,
    });

    if (unitRows.length !== unitIds.length) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Detail barang tidak lengkap",
        data: null,
      });
    }

    const countsByItemId = new Map();
    for (const u of unitRows) {
      const itemId = u.id_item;
      countsByItemId.set(itemId, (countsByItemId.get(itemId) ?? 0) + 1);
    }

    const itemIds = Array.from(countsByItemId.keys());
    if (itemIds.length > 0) {
      const itemRows = await Items.findAll({
        where: { id: { [Op.in]: itemIds } },
        attributes: ["id", "total_quantity"],
        transaction: t,
      });

      const currentQtyByItemId = new Map(itemRows.map((r) => [r.id, r.total_quantity]));

      for (const [itemId, decBy] of countsByItemId.entries()) {
        const current = Number(currentQtyByItemId.get(itemId) ?? 0);
        const next = Math.max(0, current - decBy);
        await Items.update(
          { total_quantity: next },
          { where: { id: itemId }, transaction: t },
        );
      }
    }

    await DetailItem.update(
      { status: "dipinjam" },
      { where: { id: unitIds }, transaction: t },
    );

    borrowing.status = "disetujui";
    await borrowing.save({ transaction: t });

    await t.commit();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "APPROVE_BORROWING",
      description: `Peminjaman #${id} disetujui`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Peminjaman berhasil disetujui",
      data: borrowing,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Approve borrowing error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Terjadi kesalahan pada server",
        data: null,
      });
  }
};

const rejectBorrowing = async (req, res) => {
    try {
        const { id } = req.params;

        const borrowing = await Borrowing.findByPk(id);
        if (!borrowing) {
            return res.json({ success: false, message: "Peminjaman tidak ditemukan", data: null });
        }

        if (borrowing.status !== "menunggu") {
            return res.status(400).json({ success: false, message: "Peminjaman tidak dalam status menunggu", data: null });
        }

        borrowing.status = "ditolak";
        await borrowing.save();

        await createLog({
          id_user: req.user?.id ?? null,
          action: "REJECT_BORROWING",
          description: `Peminjaman #${id} ditolak`,
          ip_address: req.ip,
        });

        return res.json({ success: true, message: "Peminjaman berhasil ditolak", data: borrowing });
    } catch (error) {
        console.log("Reject borrowing error:", error);
        return res.status(500).json({
            success: false,
            message: "Terjadi kesalahan pada server",
            data: null,
        });
    }
}

const updateBorrowingByAdmin = async (req, res) => {
  try {
    const borrowing = await Borrowing.findByPk(req.params.id);

    if (!borrowing) {
      return res.status(404).json({
        success: false,
        message: "Peminjaman tidak ditemukan",
        data: null,
      });
    }

    const dueDate = req.body?.due_date;
    const userId = req.body?.id_user != null ? Number.parseInt(String(req.body.id_user), 10) : null;

    if (dueDate != null) {
      if (isNaN(Date.parse(dueDate))) {
        return res.status(400).json({
          success: false,
          message: "due_date wajib berupa tanggal yang valid",
          data: null,
        });
      }
      borrowing.due_date = new Date(dueDate);
    }

    if (req.body?.id_user != null) {
      if (!userId) {
        return res.status(400).json({
          success: false,
          message: "id_user tidak valid",
          data: null,
        });
      }
      borrowing.id_user = userId;
    }

    await borrowing.save();

    return res.json({
      success: true,
      message: "Peminjaman berhasil diperbarui",
      data: borrowing,
    });
  } catch (error) {
    console.log("Update borrowing by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const deleteBorrowingByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const borrowing = await Borrowing.findByPk(req.params.id, { transaction: t });

    if (!borrowing) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Peminjaman tidak ditemukan",
        data: null,
      });
    }

    if (borrowing.status === "disetujui" || borrowing.status === "selesai") {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Peminjaman yang sudah disetujui atau selesai tidak bisa dihapus",
        data: null,
      });
    }

    await BorrowingDetailModel.destroy({ where: { id_borrowing: borrowing.id }, transaction: t });
    await borrowing.destroy({ transaction: t });

    await t.commit();
    return res.json({
      success: true,
      message: "Peminjaman berhasil dihapus",
      data: null,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Delete borrowing by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const getMyBorrowingById = async (req, res) => {
  try {
    const userId = req.user?.id;
    const id = parseInt(req.params.id, 10);
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized", data: null });
    if (!id) return res.status(400).json({ success: false, message: "ID tidak valid", data: null });

    const row = await Borrowing.findOne({
      where: { id, id_user: userId },
      include: [
        {
          model: BorrowingDetailModel,
          as: "borrowing_details",
          include: [
            {
              model: DetailItem,
              as: "detailItem",
              include: [{ model: Items, as: "item" }],
            },
          ],
        },
        {
          model: ReturnModel,
          as: "returned",
          required: false,
          include: [
            {
              model: ReturnDetailModel,
              as: "return_details",
              include: [{ model: DetailItem, as: "detailItem" }],
            },
          ],
        },
        { model: FinesModel, as: "fine", required: false },
      ],
    });

    if (!row) return res.status(404).json({ success: false, message: "Peminjaman tidak ditemukan", data: null });

    return res.json({ success: true, message: "Berhasil", data: row });
  } catch (error) {
    console.log("getMyBorrowingById error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const listMyFines = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized", data: null });

    const rows = await FinesModel.findAll({
      where: { id_user: userId },
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: Borrowing,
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

    return res.json({ success: true, message: "Berhasil mengambil data denda", data: rows });
  } catch (error) {
    console.log("listMyFines error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

export {
  createBorrowing,
  listBorrowings,
  listMyBorrowings,
  getMyBorrowingById,
  listMyFines,
  getBorrowingById,
  createBorrowingByAdmin,
  updateBorrowingByAdmin,
  deleteBorrowingByAdmin,
  approveBorrowing,
  rejectBorrowing,
};
    