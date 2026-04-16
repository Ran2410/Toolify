import User from "../models/usermodel.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { createLog } from "../utils/activityLogger.js";

const asTrimmedString = (value) => {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v.length ? v : null;
};

const asBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    if (v === "true") return true;
    if (v === "false") return false;
  }
  return null;
};

const asInt = (value) => {
  const n = Number.parseInt(String(value), 10);
  return Number.isNaN(n) ? null : n;
};

const sanitizeUser = (user) => {
  if (!user) return user;
  const obj = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
  delete obj.password;
  return obj;
};

const normalizeRole = (value) => {
  const v = String(value ?? "").trim().toLowerCase();
  if (v === "admin" || v === "petugas" || v === "user") return v;
  return null;
};

const createUser = async (req, res) => {
  try {
    const name = asTrimmedString(req.body?.name);
    const emailRaw = asTrimmedString(req.body?.email);
    const password = asTrimmedString(req.body?.password);
    const role = req.body?.role ? normalizeRole(req.body.role) : "user";
    const isActive = req.body?.isActive != null ? asBoolean(req.body.isActive) : true;

    const email = emailRaw ? emailRaw.toLowerCase() : null;

    const imagePath = req.file ? `/uploads/users/${req.file.filename}` : null;
    const imageFromBody = asTrimmedString(req.body?.image);
    const image = imagePath ?? imageFromBody;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "name, email, dan password wajib diisi",
        data: null,
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Format email tidak valid",
        data: null,
      });
    }

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Role tidak valid (admin/petugas/user)",
        data: null,
      });
    }

    if (isActive === null) {
      return res.status(400).json({
        success: false,
        message: "isActive harus boolean (true/false)",
        data: null,
      });
    }

    if (!validator.isLength(password, { min: 6 })) {
      return res.status(400).json({
        success: false,
        message: "Password minimal 6 karakter",
        data: null,
      });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email sudah terdaftar",
        data: null,
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const created = await User.create({
      name,
      email,
      password: passwordHash,
      role,
      image,
      isActive,
    });

    await createLog({
      id_user: req.user?.id ?? null,
      action: "CREATE_USER",
      description: `User baru '${name}' (${role}) ditambahkan`,
      ip_address: req.ip,
    });

    return res.status(201).json({
      success: true,
      message: "User berhasil dibuat",
      data: sanitizeUser(created),
    });
  } catch (error) {
    console.log("Create user error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const listUsers = async (req, res) => {
  try {
    const rows = await User.findAll({
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil data user",
      data: rows,
    });
  } catch (error) {
    console.log("List users error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const getUserById = async (req, res) => {
  try {
    const userId = asInt(req.params?.id);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "ID user tidak valid",
        data: null,
      });
    }

    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
        data: null,
      });
    }

    return res.json({
      success: true,
      message: "Berhasil mengambil detail user",
      data: user,
    });
  } catch (error) {
    console.log("Get user error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const userId = asInt(req.params?.id);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "ID user tidak valid",
        data: null,
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
        data: null,
      });
    }

    const name = req.body?.name != null ? asTrimmedString(req.body.name) : null;
    const emailRaw = req.body?.email != null ? asTrimmedString(req.body.email) : null;
    const password = req.body?.password != null ? asTrimmedString(req.body.password) : null;
    const role = req.body?.role != null ? normalizeRole(req.body.role) : null;
    const isActive = req.body?.isActive != null ? asBoolean(req.body.isActive) : null;

    const imagePath = req.file ? `/uploads/users/${req.file.filename}` : null;
    const imageFromBody = req.body?.image != null ? asTrimmedString(req.body.image) : null;
    const image = imagePath ?? imageFromBody;

    if (req.body?.email != null) {
      const email = emailRaw ? emailRaw.toLowerCase() : null;
      if (!email || !validator.isEmail(email)) {
        return res.status(400).json({
          success: false,
          message: "Format email tidak valid",
          data: null,
        });
      }

      const existing = await User.findOne({ where: { email } });
      if (existing && existing.id !== user.id) {
        return res.status(409).json({
          success: false,
          message: "Email sudah terdaftar",
          data: null,
        });
      }

      user.email = email;
    }

    if (req.body?.name != null) {
      if (!name) {
        return res.status(400).json({
          success: false,
          message: "name tidak boleh kosong",
          data: null,
        });
      }
      user.name = name;
    }

    if (req.body?.role != null) {
      if (!role) {
        return res.status(400).json({
          success: false,
          message: "Role tidak valid (admin/petugas/user)",
          data: null,
        });
      }
      user.role = role;
    }

    if (req.body?.isActive != null) {
      if (isActive === null) {
        return res.status(400).json({
          success: false,
          message: "isActive harus boolean (true/false)",
          data: null,
        });
      }
      user.isActive = isActive;
    }

    if (req.body?.password != null) {
      if (!password || !validator.isLength(password, { min: 6 })) {
        return res.status(400).json({
          success: false,
          message: "Password minimal 6 karakter",
          data: null,
        });
      }
      user.password = await bcrypt.hash(password, 10);
    }

    if (image != null) {
      user.image = image;
    }

    await user.save();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "UPDATE_USER",
      description: `User '${user.name}' (id: ${user.id}) diperbarui`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "User berhasil diperbarui",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.log("Update user error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    const userId = asInt(req.params?.id);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "ID user tidak valid",
        data: null,
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User tidak ditemukan",
        data: null,
      });
    }

    await user.destroy();

    await createLog({
      id_user: req.user?.id ?? null,
      action: "DELETE_USER",
      description: `User '${user.name}' (id: ${user.id}) dihapus`,
      ip_address: req.ip,
    });

    return res.json({
      success: true,
      message: "User berhasil dihapus",
      data: null,
    });
  } catch (error) {
    console.log("Delete user error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

export { createUser, listUsers, getUserById, updateUser, deleteUser };