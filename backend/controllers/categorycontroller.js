import Category from "../models/categorymodel.js";
import { createLog } from "../utils/activityLogger.js";

const asTrimmedString = (value) =>
    typeof value === "string" ? value.trim() : String(value ?? "").trim();

const asInt = (value) => {
    const parsed = Number.parseInt(String(value ?? ""), 10);
    return Number.isNaN(parsed) ? NaN : parsed;
};

const fetchCategories = () =>
    Category.findAll({ order: [["createdAt", "DESC"]] });

const createCategory = async (req, res) => {
    try {
        const name = asTrimmedString(req.body?.name);
        if (!name) {
            return res.status(400).json({ success: false, message: "Nama kategori wajib diisi", data: null });
        }

        const created = await Category.create({ name });
        await createLog({
          id_user: req.user?.id ?? null,
          action: "CREATE_CATEGORY",
          description: `Kategori '${name}' ditambahkan`,
          ip_address: req.ip,
        });
        return res
            .status(201)
            .json({ success: true, message: "Kategori berhasil dibuat", data: created, category: created });
    } catch (error) {
        console.log("Create category error:", error);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
    }
};

const listCategories = async (req, res) => {
    try {
        const rows = await fetchCategories();
        return res.json({ success: true, message: "Berhasil mengambil data kategori", data: rows });
    } catch (error) {
        console.log("List categories error:", error);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
    }
};

const updateCategory = async (req, res) => {
    try {
        const categoryId = asInt(req.params?.id);
        if (Number.isNaN(categoryId)) {
            return res.status(400).json({ success: false, message: "ID kategori wajib diisi", data: null });
        }

        const name = asTrimmedString(req.body?.name);
        if (!name) {
            return res.status(400).json({ success: false, message: "Nama kategori wajib diisi", data: null });
        }

        const category = await Category.findByPk(categoryId);
        if (!category) {
            return res.status(404).json({ success: false, message: "Kategori tidak ditemukan", data: null });
        }

        const existingCategory = await Category.findOne({ where: { name } });
        if (existingCategory && existingCategory.id !== categoryId) {
            return res.status(409).json({ success: false, message: "Nama kategori sudah digunakan", data: null });
        }

        category.name = name;
        await category.save();

        await createLog({
          id_user: req.user?.id ?? null,
          action: "UPDATE_CATEGORY",
          description: `Kategori '${name}' (id: ${categoryId}) diperbarui`,
          ip_address: req.ip,
        });

        return res.json({ success: true, message: "Kategori berhasil diperbarui", data: category, category });
    } catch (error) {
        console.log("Update category error:", error);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const categoryId = asInt(req.params?.id);
        if (Number.isNaN(categoryId)) {
            return res.status(400).json({ success: false, message: "ID kategori wajib diisi", data: null });
        }

        const category = await Category.findByPk(categoryId);
        if (!category) {
            return res.status(404).json({ success: false, message: "Kategori tidak ditemukan", data: null });
        }

        await category.destroy();
        await createLog({
          id_user: req.user?.id ?? null,
          action: "DELETE_CATEGORY",
          description: `Kategori '${category.name}' (id: ${categoryId}) dihapus`,
          ip_address: req.ip,
        });
        return res.json({ success: true, message: "Kategori berhasil dihapus", data: null });
    } catch (error) {
        console.log("Delete category error:", error);
        return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
    }
};

export { createCategory, listCategories, updateCategory, deleteCategory };