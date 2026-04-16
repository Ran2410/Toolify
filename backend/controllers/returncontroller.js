import ReturnModel from "../models/returnmodel.js";
import ReturnDetailModel from "../models/returndetailmodel.js";
import Borrowing from "../models/borrowingmodel.js";
import BorrowingDetailModel from "../models/borrowingdetailmodel.js";
import DetailItem from "../models/detailitemmodel.js";
import Items from "../models/itemsmodel.js";
import User from "../models/usermodel.js";
import sequelize from "../configs/postgresql.js";
import { Op } from "sequelize";
import { createLog } from "../utils/activityLogger.js";

const asInt = (value) => {
  const n = Number.parseInt(String(value), 10);
  return Number.isNaN(n) ? null : n;
};

const parseJsonArray = (value) => {
  if (value == null) return null;
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return null;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const normalizeReportedStatus = (value) => {
  const v = String(value ?? "").trim().toLowerCase();
  if (v === "baik" || v === "rusak" || v === "hilang") return v;
  return null;
};

const createReturn = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const userId = req.user?.id;
    const borrowingId = asInt(req.body?.id_borrowing ?? req.body?.borrowing_id);
    const note = typeof req.body?.note === "string" ? req.body.note.trim() : null;

    if (!userId) {
      await t.rollback();
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
        data: null,
      });
    }

    if (!borrowingId) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "id_borrowing wajib diisi",
        data: null,
      });
    }

    if (!req.file) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Foto pengembalian wajib diunggah",
        data: null,
      });
    }

    const borrowing = await Borrowing.findByPk(borrowingId, { transaction: t });
    if (!borrowing) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Data peminjaman tidak ditemukan",
        data: null,
      });
    }

    if (borrowing.id_user !== userId) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: "Anda tidak memiliki akses ke peminjaman ini",
        data: null,
      });
    }

    if (borrowing.status !== "disetujui") {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Pengembalian hanya bisa diajukan untuk peminjaman yang disetujui",
        data: null,
      });
    }

    const borrowingDetails = await BorrowingDetailModel.findAll({
      where: { id_borrowing: borrowingId },
      transaction: t,
    });

    const borrowedUnitIds = borrowingDetails.map((d) => d.id_detail_item);
    if (borrowedUnitIds.length === 0) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Detail peminjaman tidak ditemukan",
        data: null,
      });
    }

    const existing = await ReturnModel.findOne({
      where: { id_borrowing: borrowingId },
      transaction: t,
    });

    if (existing) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Pengembalian untuk peminjaman ini sudah pernah diajukan",
        data: null,
      });
    }

    const photoPath = `/uploads/returns/${req.file.filename}`;

    const created = await ReturnModel.create(
      {
        id_borrowing: borrowingId,
        id_user: userId,
        returned_at: new Date(),
        photo: photoPath,
        note,
        status: "menunggu",
      },
      { transaction: t },
    );

    // Return details created with null status — kondisi ditentukan admin saat approve
    await ReturnDetailModel.bulkCreate(
      borrowedUnitIds.map((id_detail_item) => ({
        id_return: created.id,
        id_detail_item,
        reported_status: null,
      })),
      { transaction: t },
    );

    if (!borrowing.returned_at) {
      borrowing.returned_at = created.returned_at;
      await borrowing.save({ transaction: t });
    }

    await t.commit();
    return res.status(201).json({
      success: true,
      message: "Pengembalian berhasil diajukan",
      data: created,
    });
  } catch (error) {
    await t.rollback();
    console.log("Create return error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const getReturnById = async (req, res) => {
  try {
    const ret = await ReturnModel.findByPk(req.params.id, {
      include: [
        {
          model: ReturnDetailModel,
          as: "return_details",
          include: [{ model: DetailItem, as: "detailItem" }],
        },
      ],
    });

    if (!ret) {
      return res.status(404).json({
        success: false,
        message: "Data pengembalian tidak ditemukan",
        data: null,
      });
    }

    return res.json({
      success: true,
      message: "Berhasil mengambil detail pengembalian",
      data: ret,
    });
  } catch (error) {
    console.log("Get return by id error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const createReturnByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const borrowingId = asInt(req.body?.id_borrowing ?? req.body?.borrowing_id);
    const note = typeof req.body?.note === "string" ? req.body.note.trim() : null;
    const returnItemsRaw = req.body?.return_items ?? req.body?.returned_items ?? req.body?.items ?? null;
    const returnItems = parseJsonArray(returnItemsRaw);

    if (!borrowingId) {
      await t.rollback();
      return res.status(400).json({ success: false, message: "id_borrowing wajib diisi", data: null });
    }

    if (!req.file) {
      await t.rollback();
      return res.status(400).json({ success: false, message: "Foto pengembalian wajib diunggah", data: null });
    }

    const borrowing = await Borrowing.findByPk(borrowingId, { transaction: t });
    if (!borrowing) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Data peminjaman tidak ditemukan", data: null });
    }

    if (borrowing.status !== "disetujui") {
      await t.rollback();
      return res.status(400).json({ success: false, message: "Pengembalian hanya bisa dibuat untuk peminjaman yang disetujui", data: null });
    }

    const borrowingDetails = await BorrowingDetailModel.findAll({ where: { id_borrowing: borrowingId }, transaction: t });
    const borrowedUnitIds = borrowingDetails.map((d) => d.id_detail_item);

    const existing = await ReturnModel.findOne({ where: { id_borrowing: borrowingId }, transaction: t });
    if (existing) {
      await t.rollback();
      return res.status(400).json({ success: false, message: "Pengembalian untuk peminjaman ini sudah pernah diajukan", data: null });
    }

    const created = await ReturnModel.create(
      {
        id_borrowing: borrowingId,
        id_user: borrowing.id_user,
        returned_at: new Date(),
        photo: `/uploads/returns/${req.file.filename}`,
        note,
        status: "menunggu",
      },
      { transaction: t },
    );

    const normalizedItems = (() => {
      if (!returnItems) {
        return borrowedUnitIds.map((id_detail_item) => ({ id_detail_item, reported_status: "baik" }));
      }

      return returnItems
        .map((it) => {
          const id_detail_item = asInt(it?.id_detail_item ?? it?.id);
          const reported_status = normalizeReportedStatus(it?.reported_status ?? it?.status ?? it?.kondisi);
          if (!id_detail_item || !reported_status) return null;
          return { id_detail_item, reported_status };
        })
        .filter(Boolean);
    })();

    await ReturnDetailModel.bulkCreate(
      normalizedItems.map((it) => ({
        id_return: created.id,
        id_detail_item: it.id_detail_item,
        reported_status: it.reported_status,
      })),
      { transaction: t },
    );

    if (!borrowing.returned_at) {
      borrowing.returned_at = created.returned_at;
      await borrowing.save({ transaction: t });
    }

    await t.commit();
    return res.status(201).json({
      success: true,
      message: "Pengembalian admin berhasil dibuat",
      data: created,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Create return by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const listReturns = async (req, res) => {
  try {
    const rows = await ReturnModel.findAll({
      order: [["createdAt", "DESC"]],
      include: [
        {
          model: User,
          as: "user",
          attributes: ["id", "name"],
        },
        {
          model: Borrowing,
          as: "borrowing",
          attributes: ["id", "borrowed_at", "due_date"],
        },
        {
          model: ReturnDetailModel,
          as: "return_details",
          include: [{ model: DetailItem, as: "detailItem" }],
        },
      ],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data pengembalian",
      data: rows,
    });
  } catch (error) {
    console.log("List returns error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listMyReturns = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
        data: null,
      });
    }

    const rows = await ReturnModel.findAll({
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
        {
          model: ReturnDetailModel,
          as: "return_details",
          include: [{ model: DetailItem, as: "detailItem" }],
        },
      ],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data pengembalian anda",
      data: rows,
    });
  } catch (error) {
    console.log("List my returns error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const approveReturn = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const returnId = asInt(req.params?.id);
    const verifierId = req.user?.id;

    if (!returnId) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "ID pengembalian tidak valid",
        data: null,
      });
    }

    const ret = await ReturnModel.findByPk(returnId, { transaction: t });
    if (!ret) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Data pengembalian tidak ditemukan",
        data: null,
      });
    }

    if (ret.status !== "menunggu") {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Pengembalian tidak dalam status menunggu",
        data: null,
      });
    }

    const borrowing = await Borrowing.findByPk(ret.id_borrowing, { transaction: t });
    if (!borrowing) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Data peminjaman tidak ditemukan",
        data: null,
      });
    }

    // Admin-provided kondisi per unit
    const adminItemsRaw = req.body?.return_items;
    const adminItems = parseJsonArray(adminItemsRaw) ?? [];
    const kondisiMap = new Map(
      adminItems
        .map((it) => {
          const id = asInt(it?.id_detail_item ?? it?.id);
          const s = normalizeReportedStatus(it?.reported_status ?? it?.status);
          return id && s ? [id, s] : null;
        })
        .filter(Boolean)
    );

    // Get return_details (created at submission with null status)
    let returnDetails = await ReturnDetailModel.findAll({
      where: { id_return: ret.id },
      transaction: t,
    });

    // Safety: if no return_details (old data / admin-created), create from borrowing_details
    if (returnDetails.length === 0) {
      const borrowingDetails = await BorrowingDetailModel.findAll({
        where: { id_borrowing: borrowing.id },
        transaction: t,
      });
      await ReturnDetailModel.bulkCreate(
        borrowingDetails.map((bd) => ({
          id_return: ret.id,
          id_detail_item: bd.id_detail_item,
          reported_status: kondisiMap.get(bd.id_detail_item) ?? "baik",
        })),
        { transaction: t }
      );
      returnDetails = await ReturnDetailModel.findAll({ where: { id_return: ret.id }, transaction: t });
    } else {
      // Update reported_status with admin-provided kondisi
      for (const d of returnDetails) {
        const status = kondisiMap.get(d.id_detail_item) ?? d.reported_status ?? "baik";
        await d.update({ reported_status: status }, { transaction: t });
      }
    }

    // Re-fetch to get updated statuses
    const finalDetails = await ReturnDetailModel.findAll({ where: { id_return: ret.id }, transaction: t });

    const detailItemIds = finalDetails.map((d) => d.id_detail_item);
    const unitRows = await DetailItem.findAll({
      where: { id: { [Op.in]: detailItemIds } },
      attributes: ["id", "id_item"],
      transaction: t,
    });
    const itemIdByDetailId = new Map(unitRows.map((r) => [r.id, r.id_item]));
    const countsByItemId = new Map();

    for (const d of finalDetails) {
      if (d.reported_status === "hilang") {
        await DetailItem.update({ status: "hilang" }, { where: { id: d.id_detail_item }, transaction: t });
      } else if (d.reported_status === "rusak") {
        await DetailItem.update({ status: "rusak", condition: "rusak" }, { where: { id: d.id_detail_item }, transaction: t });
      } else {
        await DetailItem.update({ status: "tersedia", condition: "baik" }, { where: { id: d.id_detail_item }, transaction: t });
        const itemId = itemIdByDetailId.get(d.id_detail_item);
        if (itemId) countsByItemId.set(itemId, (countsByItemId.get(itemId) ?? 0) + 1);
      }
    }

    for (const [itemId, incBy] of countsByItemId.entries()) {
      await Items.increment({ total_quantity: incBy }, { where: { id: itemId }, transaction: t });
    }

    // Set compensation for rusak/hilang units
    const needsComp = finalDetails.filter(
      (d) => d.reported_status === "rusak" || d.reported_status === "hilang"
    );
    if (needsComp.length > 0) {
      const compDetailItemIds = needsComp.map((d) => d.id_detail_item);
      const detailsForComp = await DetailItem.findAll({
        where: { id: { [Op.in]: compDetailItemIds } },
        attributes: ["id", "id_item"],
        include: [{ model: Items, as: "item", attributes: ["id", "price"] }],
        transaction: t,
      });
      const priceByDetailItemId = new Map(
        detailsForComp.map((d) => [d.id, Number(d.item?.price ?? 0)])
      );
      for (const d of needsComp) {
        const amount = priceByDetailItemId.get(d.id_detail_item) ?? 0;
        await d.update({ compensation_amount: amount, compensation_status: "menunggu" }, { transaction: t });
      }
    }

    borrowing.status = "selesai";
    if (!borrowing.returned_at) borrowing.returned_at = ret.returned_at;
    await borrowing.save({ transaction: t });

    ret.status = "diterima";
    ret.verified_by = verifierId ?? null;
    ret.verified_at = new Date();
    ret.reject_reason = null;
    await ret.save({ transaction: t });

    await t.commit();
    await createLog({
      id_user: verifierId ?? null,
      action: "APPROVE_RETURN",
      description: `Pengembalian #${returnId} diterima`,
      ip_address: req.ip,
    });
    return res.json({
      success: true,
      message: "Pengembalian berhasil disetujui",
      data: ret,
    });
  } catch (error) {
    await t.rollback();
    console.log("Approve return error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const rejectReturn = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const returnId = asInt(req.params?.id);
    const verifierId = req.user?.id;
    const rejectReason = typeof req.body?.reject_reason === "string" ? req.body.reject_reason.trim() : null;

    if (!returnId) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "ID pengembalian tidak valid",
        data: null,
      });
    }

    const ret = await ReturnModel.findByPk(returnId, { transaction: t });
    if (!ret) {
      await t.rollback();
      return res.status(404).json({
        success: false,
        message: "Data pengembalian tidak ditemukan",
        data: null,
      });
    }

    if (ret.status !== "menunggu") {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Pengembalian tidak dalam status menunggu",
        data: null,
      });
    }

    ret.status = "ditolak";
    ret.verified_by = verifierId ?? null;
    ret.verified_at = new Date();
    ret.reject_reason = rejectReason;

    await ret.save({ transaction: t });

    await t.commit();
    await createLog({
      id_user: verifierId ?? null,
      action: "REJECT_RETURN",
      description: `Pengembalian #${returnId} ditolak${rejectReason ? ": " + rejectReason : ""}`,
      ip_address: req.ip,
    });
    return res.json({
      success: true,
      message: "Pengembalian berhasil ditolak",
      data: ret,
    });
  } catch (error) {
    await t.rollback();
    console.log("Reject return error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const updateReturnByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const ret = await ReturnModel.findByPk(req.params.id, { transaction: t });

    if (!ret) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Data pengembalian tidak ditemukan", data: null });
    }

    if (ret.status !== "menunggu") {
      await t.rollback();
      return res.status(400).json({ success: false, message: "Hanya pengembalian status menunggu yang bisa diperbarui", data: null });
    }

    if (req.body?.note != null) {
      ret.note = typeof req.body.note === "string" ? req.body.note.trim() : null;
    }

    if (req.file) {
      ret.photo = `/uploads/returns/${req.file.filename}`;
    }

    const returnItemsRaw = req.body?.return_items ?? req.body?.returned_items ?? req.body?.items ?? null;
    const returnItems = parseJsonArray(returnItemsRaw);

    if (returnItems) {
      const normalizedItems = returnItems
        .map((it) => {
          const id_detail_item = asInt(it?.id_detail_item ?? it?.id);
          const reported_status = normalizeReportedStatus(it?.reported_status ?? it?.status ?? it?.kondisi);
          if (!id_detail_item || !reported_status) return null;
          return { id_detail_item, reported_status };
        })
        .filter(Boolean);

      await ReturnDetailModel.destroy({ where: { id_return: ret.id }, transaction: t });
      await ReturnDetailModel.bulkCreate(
        normalizedItems.map((it) => ({
          id_return: ret.id,
          id_detail_item: it.id_detail_item,
          reported_status: it.reported_status,
        })),
        { transaction: t },
      );
    }

    await ret.save({ transaction: t });
    await t.commit();

    return res.json({
      success: true,
      message: "Pengembalian berhasil diperbarui",
      data: ret,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Update return by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const deleteReturnByAdmin = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const ret = await ReturnModel.findByPk(req.params.id, { transaction: t });

    if (!ret) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Data pengembalian tidak ditemukan", data: null });
    }

    if (ret.status !== "menunggu") {
      await t.rollback();
      return res.status(400).json({ success: false, message: "Hanya pengembalian status menunggu yang bisa dihapus", data: null });
    }

    const borrowing = await Borrowing.findByPk(ret.id_borrowing, { transaction: t });

    await ReturnDetailModel.destroy({ where: { id_return: ret.id }, transaction: t });
    await ret.destroy({ transaction: t });

    if (borrowing && borrowing.status !== "selesai") {
      borrowing.returned_at = null;
      await borrowing.save({ transaction: t });
    }

    await t.commit();

    return res.json({
      success: true,
      message: "Pengembalian berhasil dihapus",
      data: null,
    });
  } catch (error) {
    if (!t.finished) await t.rollback();
    console.log("Delete return by admin error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const resolveCompensation = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const returnId = asInt(req.params?.id);
    const detailId = asInt(req.params?.detailId);
    const compensationType = req.body?.compensation_type;

    if (!returnId || !detailId) {
      await t.rollback();
      return res.status(400).json({ success: false, message: "ID tidak valid", data: null });
    }

    if (!["ganti_barang", "ganti_uang"].includes(compensationType)) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "compensation_type harus 'ganti_barang' atau 'ganti_uang'",
        data: null,
      });
    }

    const detail = await ReturnDetailModel.findOne({
      where: { id: detailId, id_return: returnId },
      transaction: t,
    });

    if (!detail) {
      await t.rollback();
      return res.status(404).json({ success: false, message: "Data kompensasi tidak ditemukan", data: null });
    }

    if (detail.compensation_status !== "menunggu") {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: "Kompensasi ini sudah diselesaikan atau tidak memerlukan kompensasi",
        data: null,
      });
    }

    detail.compensation_type = compensationType;
    detail.compensation_status = "selesai";
    await detail.save({ transaction: t });

    await t.commit();
    await createLog({
      id_user: req.user?.id ?? null,
      action: "RESOLVE_COMPENSATION",
      description: `Kompensasi return_detail #${detailId} (return #${returnId}) diselesaikan dengan ${compensationType}`,
      ip_address: req.ip,
    });
    return res.json({
      success: true,
      message: "Kompensasi berhasil diselesaikan",
      data: detail,
    });
  } catch (error) {
    await t.rollback();
    console.log("Resolve compensation error:", error);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

export { createReturn, listReturns, listMyReturns, getReturnById, createReturnByAdmin, updateReturnByAdmin, deleteReturnByAdmin, approveReturn, rejectReturn, resolveCompensation };
