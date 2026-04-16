import DetailItem from "../models/detailitemmodel.js";
import Items from "../models/itemsmodel.js";
import { Op } from "sequelize";

const asTrimmedString = (value) =>
  typeof value === "string" ? value.trim() : String(value ?? "").trim();

const asInt = (value) => {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isNaN(parsed) ? NaN : parsed;
};

const buildPrefixFromItemName = (name) => {
  const cleaned = String(name ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, " ")
    .trim();

  if (!cleaned) return "UNIT";

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    return `${words[0][0]}${words[1][0]}${words[2][0]}`;
  }

  const merged = words.join("");
  return merged.slice(0, 3) || "UNIT";
};

const createDetailItem = async (req, res) => {
  try {
    const body = req.body ?? {};

    const idItem = asInt(body.id_item);
    const codeUnit = asTrimmedString(body.code_unit);
    const condition = asTrimmedString(body.condition) || "baik";

    if (Number.isNaN(idItem) || !codeUnit) {
      return res.status(400).json({
        success: false,
        message: "id_item dan code_unit wajib diisi",
        data: null,
      });
    }

    const item = await Items.findByPk(idItem);
    if (!item) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Barang tidak ditemukan",
          data: null,
        });
    }

    const currentCount = await DetailItem.count({
      where: { id_item: idItem },
    });

    if (currentCount >= item.total_quantity) {
      return res.status(400).json({
        success: false,
        message: "Jumlah unit sudah mencapai stok total barang",
        data: null,
      });
    }

    const existingCodeUnit = await DetailItem.findOne({
      where: { code_unit: codeUnit },
    });

    if (existingCodeUnit) {
      return res.status(409).json({
        success: false,
        message: "Kode unit sudah digunakan",
        data: null,
      });
    }

    const detailItem = await DetailItem.create({
      id_item: idItem,
      code_unit: codeUnit,
      condition,
    });

    return res.status(201).json({
      success: true,
      message: "Unit barang berhasil dibuat",
      data: detailItem,
      detailItem,
    });
  } catch (error) {
    console.error("Create detail item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listDetailPerItem = async (req, res) => {
  try {
    const idItem = asInt(req.params?.id_item);
    if (Number.isNaN(idItem)) {
      return res
        .status(400)
        .json({ success: false, message: "ID barang wajib diisi", data: null });
    }

    const rows = await DetailItem.findAll({
      where: { id_item: idItem },
      order: [["createdAt", "DESC"]],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil detail barang",
      data: rows,
    });
  } catch (error) {
    console.log("List detail items error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const updateDetailItem = async (req, res) => {
  try {
    const detailId = asInt(req.params?.id);
    if (Number.isNaN(detailId)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "ID detail barang wajib diisi",
          data: null,
        });
    }

    const body = req.body ?? {};
    const condition = asTrimmedString(body.condition);
    const status = asTrimmedString(body.status);
    const codeUnit = asTrimmedString(body.code_unit);

    const detail = await DetailItem.findByPk(detailId);
    if (!detail) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Detail barang tidak ditemukan",
          data: null,
        });
    }

    if (condition) detail.condition = condition;
    if (status) detail.status = status;
    if (codeUnit) {
      const existingCodeUnit = await DetailItem.findOne({
        where: { code_unit: codeUnit, id: { [Op.ne]: detailId } },
      });

      if (existingCodeUnit) {
        return res.status(409).json({
          success: false,
          message: "Kode unit sudah digunakan",
          data: null,
        });
      }
      detail.code_unit = codeUnit;
    }
    await detail.save();
    return res.json({
      success: true,
      message: "Detail barang berhasil diperbarui",
      data: detail,
    });
  } catch (error) {
    console.log("Update detail item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const deleteDetailItem = async (req, res) => {
  try {
    const detailId = asInt(req.params?.id);
    if (Number.isNaN(detailId)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "ID detail barang wajib diisi",
          data: null,
        });
    }

    const detail = await DetailItem.findByPk(detailId);
    if (!detail) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Detail barang tidak ditemukan",
          data: null,
        });
    }

    await detail.destroy();
    return res.json({
      success: true,
      message: "Detail barang berhasil dihapus",
      data: null,
    });
  } catch (error) {
    console.log("Delete detail item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const generateDetailItems = async (req, res) => {
  try {
    const body = req.body ?? {};
    const idItem = asInt(body.id_item);
    const rawPrefix = asTrimmedString(body.prefix).toUpperCase();

    if (Number.isNaN(idItem)) {
      return res.status(400).json({
        success: false,
        message: "id_item wajib diisi",
        data: null,
      });
    }

    const item = await Items.findByPk(idItem);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Barang tidak ditemukan",
        data: null,
      });
    }

    const totalQty = Number(item.total_quantity ?? 0);
    const existing = await DetailItem.findAll({
      where: { id_item: idItem },
      attributes: ["code_unit"],
    });

    if (existing.length >= totalQty) {
      return res.status(400).json({
        success: false,
        message:
          "Semua unit untuk barang ini sudah punya kode. Tambah stok dulu jika ingin generate unit baru.",
        data: null,
      });
    }

    const prefix = rawPrefix || buildPrefixFromItemName(item.name);
    const existingCodes = new Set(existing.map((row) => String(row.code_unit ?? "").toUpperCase()));

    const newUnitsPayload = [];
    for (let i = 1; i <= totalQty; i += 1) {
      const code = `${prefix}-${i}`;
      if (!existingCodes.has(code)) {
        newUnitsPayload.push({
          id_item: idItem,
          code_unit: code,
          condition: "baik",
          status: "tersedia",
        });
      }
    }

    if (newUnitsPayload.length === 0) {
      return res.status(400).json({
        success: false,
        message:
          "Tidak ada unit baru yang bisa digenerate. Pastikan prefix benar atau tambah stok terlebih dahulu.",
        data: null,
      });
    }

    const created = await DetailItem.bulkCreate(newUnitsPayload);

    return res.status(201).json({
      success: true,
      message: `${created.length} unit berhasil digenerate`,
      data: {
        prefix,
        createdCount: created.length,
        totalQuantity: totalQty,
        existingCount: existing.length,
        units: created,
      },
    });
  } catch (error) {
    console.log("Generate detail items error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};
export { createDetailItem, listDetailPerItem, updateDetailItem, deleteDetailItem, generateDetailItems,
};