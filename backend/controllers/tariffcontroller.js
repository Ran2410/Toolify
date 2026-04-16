import { Op } from "sequelize";
import TariffModel from "../models/tariffmodel.js";
import { createLog } from "../utils/activityLogger.js";

const parseDateOnly = (value) => {
  const text = String(value || "").trim();
  if (!text) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  return text;
};

const createTariff = async (req, res) => {
  try {
    const { name, effectiveDate, value, isActive } = req.body;

    const cleanedName = typeof name === "string" ? name.trim() : "";
    const dateOnly = parseDateOnly(effectiveDate);
    const numericValue = parseFloat(value);

    if (!cleanedName) {
      return res.status(400).json({
        success: false,
        message: "Nama tarif wajib diisi",
        data: null,
      });
    }
    if (!dateOnly) {
      return res.status(400).json({
        success: false,
        message:
          "Tanggal berlaku wajib diisi dengan format yang valid (YYYY-MM-DD)",
        data: null,
      });
    }
    if (Number.isNaN(numericValue) || numericValue < 0) {
      return res.status(400).json({
        success: false,
        message: "Nilai tarif wajib diisi dengan angka yang valid",
        data: null,
      });
    }

    const row = await TariffModel.create({
      name: cleanedName,
      effectiveDate: dateOnly,
      value: numericValue,
      isActive: Boolean(isActive),
    });

    await createLog({
      id_user: req.user?.id ?? null,
      action: "CREATE_TARIFF",
      description: `Tarif '${row.name}' ditambahkan (Rp ${row.value}/hari)`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Tarif berhasil dibuat",
      data: row,
    });
  } catch (error) {
    console.log("Create tariff error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listTariffs = async (req, res) => {
  try {
    const { name } = req.query;
    const where = {};

    if (name) {
      where.name = { [Op.iLike]: `%${String(name).trim()}%` };
    }

    const rows = await TariffModel.findAll({
      where,
      order: [
        ["name", "ASC"],
        ["effectiveDate", "DESC"],
        ["id", "DESC"],
      ],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data tarif",
      data: rows,
    });
  } catch (error) {
    console.log("List tariff error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const deleteTariffs = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await TariffModel.findByPk(id);

    if (!rows) {
      return res
        .status(404)
        .json({ success: false, message: "Tarif tidak ditemukan", data: null });
    }

    await rows.destroy();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "DELETE_TARIFF",
      description: `Tarif (id: ${id}) dihapus`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Tarif berhasil dihapus",
      data: null,
    });
  } catch (error) {
    console.log("Delete tariff error:", error);
    return res
      .status(500)
      .json({
        success: false,
        message: "Terjadi kesalahan pada server",
        data: null,
      });
  }
};

const updateTariffs = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await TariffModel.findByPk(id);

    if (!rows) {
      return res.status(404).json({
        success: false,
        message: "Tarif tidak ditemukan",
        data: null,
      });
    }

    const { name, effectiveDate, value, isActive } = req.body;

    if (name != null) {
      const cleanedName = typeof name === "string" ? name.trim() : "";
      if (!cleanedName) {
        return res.status(400).json({
          success: false,
          message: "name tidak valid",
          data: null,
        });
      }
      rows.name = cleanedName;
    }

    if (effectiveDate != null) {
      const dateOnly = parseDateOnly(effectiveDate);
      if (!dateOnly) {
        return res.status(400).json({
          success: false,
          message: "effectiveDate tidak valid (YYYY-MM-DD)",
          data: null,
        });
      }
      rows.effectiveDate = dateOnly;
    }

    if (value != null) {
      const numericValue = parseFloat(value);
      if (Number.isNaN(numericValue) || numericValue < 0) {
        return res.status(400).json({
          success: false,
          message: "value tidak valid (angka >= 0)",
          data: null,
        });
      }
      rows.value = numericValue;
    }

    if (isActive != null) {
      rows.isActive = Boolean(isActive);
    }

    await rows.save();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "UPDATE_TARIFF",
      description: `Tarif '${rows.name}' (id: ${id}) diperbarui`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Tarif berhasil diupdate",
      data: rows,
    });
  } catch (error) {
    console.log("Update tariff error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};


export { createTariff, listTariffs, deleteTariffs, updateTariffs };
