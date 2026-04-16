import Items from "../models/itemsmodel.js";
import Category from "../models/categorymodel.js";
import { createLog } from "../utils/activityLogger.js";

const asTrimmedString = (value) =>
  typeof value === "string" ? value.trim() : String(value ?? "").trim();

const asInt = (value) => {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isNaN(parsed) ? NaN : parsed;
};

const getItemPayload = (req) => {
  const body = req.body ?? {};
  const rawPrice = parseFloat(body.price);

  return {
    name: asTrimmedString(body.name),
    description: asTrimmedString(body.description),
    categoryId: asInt(body.id_category),
    totalQuantity: asInt(body.total_quantity),
    price: Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0,
    imagePath: req.file ? `uploads/items/${req.file.filename}` : null,
    hasBody: req.body != null,
  };
};

const createItem = async (req, res) => {
  try {
    const { name, description, categoryId, totalQuantity, imagePath, hasBody } =
      getItemPayload(req);

    if (!hasBody) {
      return res.status(400).json({
        success: false,
        message:
          "Body request tidak ada atau tidak terbaca. Jika upload gambar, gunakan multipart/form-data.",
        data: null,
      });
    }

    if (!name) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Nama barang wajib diisi",
          data: null,
        });
    }
    if (!description) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Deskripsi barang wajib diisi",
          data: null,
        });
    }
    if (!imagePath) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Gambar barang wajib diisi",
          data: null,
        });
    }
    if (Number.isNaN(categoryId)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Kategori wajib dipilih",
          data: null,
        });
    }
    if (Number.isNaN(totalQuantity) || totalQuantity < 0) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Jumlah total harus berupa angka bulat 0 atau lebih",
          data: null,
        });
    }
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Kategori tidak ditemukan",
          data: null,
        });
    }

    const newItem = await Items.create({
      name,
      description,
      id_category: categoryId,
      total_quantity: totalQuantity,
      price,
      image: imagePath,
    });

    await createLog({
      id_user: req.user?.id ?? null,
      action: "CREATE_ITEM",
      description: `Barang '${name}' ditambahkan`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Barang berhasil dibuat",
      data: newItem,
      item: newItem,
    });
  } catch (error) {
    console.log("Create item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listItems = async (req, res) => {
  try {
    const rows = await Items.findAll({
      order: [["createdAt", "DESC"]],
      include: [{ model: Category, as: "category", attributes: ["id", "name"] }],
    });
    return res.json({
      success: true,
      message: "Berhasil mengambil data barang",
      data: rows,
    });
  } catch (error) {
    console.log("List items error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const updateItems = async (req, res) => {
  try {
    const itemId = asInt(req.params?.id);
    if (Number.isNaN(itemId)) {
      return res
        .status(400)
        .json({ success: false, message: "ID barang wajib diisi", data: null });
    }

    const { name, description, categoryId, totalQuantity, price } =
      getItemPayload(req);

    if (!name) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Nama barang wajib diisi",
          data: null,
        });
    }
    if (!description) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Deskripsi barang wajib diisi",
          data: null,
        });
    }
    if (Number.isNaN(categoryId)) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Kategori wajib dipilih",
          data: null,
        });
    }
    if (Number.isNaN(totalQuantity) || totalQuantity < 0) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Jumlah total harus berupa angka bulat 0 atau lebih",
          data: null,
        });
    }

    const item = await Items.findByPk(itemId);
    if (!item) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Barang tidak ditemukan",
          data: null,
        });
    }

    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Kategori tidak ditemukan",
          data: null,
        });
    }

    if (req.file) {
      item.image = `uploads/items/${req.file.filename}`;
    }

    item.name = name;
    item.description = description;
    item.id_category = categoryId;
    item.total_quantity = totalQuantity;
    item.price = price;

    await item.save();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "UPDATE_ITEM",
      description: `Barang '${item.name}' (id: ${item.id}) diperbarui`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Barang berhasil diperbarui",
      data: item,
      item,
    });
  } catch (error) {
    console.log("Update item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const deleteItem = async (req, res) => {
  try {
    const itemId = asInt(req.params?.id);
    if (Number.isNaN(itemId)) {
      return res
        .status(400)
        .json({ success: false, message: "ID barang wajib diisi", data: null });
    }

    const item = await Items.findByPk(itemId);
    if (!item) {
      return res
        .status(404)
        .json({
          success: false,
          message: "Barang tidak ditemukan",
          data: null,
        });
    }

    await item.destroy();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "DELETE_ITEM",
      description: `Barang '${item.name}' (id: ${item.id}) dihapus`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "Barang berhasil dihapus",
      data: null,
    });
  } catch (error) {
    console.log("Delete item error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

export { createItem, listItems, updateItems, deleteItem };
