import bcrypt from "bcrypt";
import validator from "validator";
import User from "../models/usermodel.js";

const asTrimmedString = (value) => {
  if (typeof value !== "string") return null;
  const v = value.trim();
  return v.length ? v : null;
};

const sanitizeUser = (user) => {
  if (!user) return user;
  const obj = typeof user.toJSON === "function" ? user.toJSON() : { ...user };
  delete obj.password;
  return obj;
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
        data: null,
      });
    }

    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password"] },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pengguna tidak ditemukan",
        data: null,
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Akun pengguna tidak aktif",
        data: null,
      });
    }

    return res.json({
      success: true,
      message: "Berhasil mengambil profil pengguna",
      data: user,
    });
  } catch (error) {
    console.log("Get profile error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
        data: null,
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pengguna tidak ditemukan",
        data: null,
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Akun pengguna tidak aktif",
        data: null,
      });
    }

    const name = req.body?.name != null ? asTrimmedString(req.body.name) : null;
    const emailRaw = req.body?.email != null ? asTrimmedString(req.body.email) : null;
    const password = req.body?.password != null ? asTrimmedString(req.body.password) : null;

    const imagePath = req.file ? `/uploads/users/${req.file.filename}` : null;
    const imageFromBody = req.body?.image != null ? asTrimmedString(req.body.image) : null;
    const image = imagePath ?? imageFromBody;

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

    return res.json({
      success: true,
      message: "Profil berhasil diperbarui",
      data: sanitizeUser(user),
    });
  } catch (error) {
    console.log("Update profile error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

export { getProfile, updateProfile };
