import User from "../models/usermodel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { Op } from "sequelize";

const createEmailTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || "587"),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ success: false, message: "Pengguna tidak ditemukan", data: null });
    }

    if (user.isActive === false) {
      return res.status(403).json({ success: false, message: "Akun pengguna tidak aktif", data: null });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Email atau kata sandi salah", data: null });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );

    return res.json({
      success: true,
      message: "Berhasil login",
      data: { token },
    });
  } catch (error) {
    console.log("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const logoutUser = async (req, res) => {
    try {
  return res.status(200).json({ success: true, message: "Berhasil logout", data: null });
    } catch (error) {
  return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
    }
}

const forgotPassword = async (req, res) => {
  try {
    const email = req.body?.email?.trim()?.toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: "Email wajib diisi", data: null });
    }

    const user = await User.findOne({ where: { email } });

    if (!user || user.isActive === false) {
      return res.json({
        success: true,
        message: "Jika email terdaftar dan aktif, link reset password telah dikirim.",
        data: null,
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 60 * 60 * 1000);

    user.reset_password_token = token;
    user.reset_password_expiry = expiry;
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL;
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    const transporter = createEmailTransporter();
    await transporter.sendMail({
      from: `"Toolify" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: user.email,
      subject: "Reset Password – Toolify",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#f9fafb;border-radius:12px;">
          <div style="text-align:center;margin-bottom:28px;">
            <div style="display:inline-flex;align-items:center;justify-content:center;width:56px;height:56px;background:#7c3aed;border-radius:14px;margin-bottom:12px;">
              <span style="color:#fff;font-size:24px;">🔑</span>
            </div>
            <h1 style="margin:0;color:#111827;font-size:22px;font-weight:700;">Reset Password</h1>
            <p style="margin:6px 0 0;color:#6b7280;font-size:14px;">Toolify – Sistem Peminjaman Alat</p>
          </div>
          <div style="background:#fff;border-radius:10px;padding:24px;border:1px solid #e5e7eb;">
            <p style="color:#374151;font-size:15px;margin:0 0 8px;">Halo, <strong>${user.name}</strong></p>
            <p style="color:#6b7280;font-size:14px;margin:0 0 20px;line-height:1.6;">
              Kami menerima permintaan reset password untuk akun Anda. Klik tombol di bawah untuk membuat password baru. Link ini berlaku selama <strong>1 jam</strong>.
            </p>
            <div style="text-align:center;margin:24px 0;">
              <a href="${resetUrl}"
                style="display:inline-block;padding:12px 32px;background:#7c3aed;color:#fff;font-weight:600;font-size:15px;border-radius:10px;text-decoration:none;">
                Reset Password Saya
              </a>
            </div>
            <p style="color:#9ca3af;font-size:12px;margin:16px 0 0;line-height:1.6;">
              Jika tombol tidak berfungsi, salin dan tempel link berikut di browser Anda:<br/>
              <a href="${resetUrl}" style="color:#7c3aed;word-break:break-all;">${resetUrl}</a>
            </p>
          </div>
          <p style="color:#9ca3af;font-size:12px;text-align:center;margin:20px 0 0;">
            Jika Anda tidak meminta reset password, abaikan email ini. Akun Anda tetap aman.
          </p>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: "Link reset password telah dikirim ke email Anda.",
      data: null,
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

const resetPassword = async (req, res) => {
  try {
    const token = req.body?.token?.trim();
    const password = req.body?.password;

    if (!token || !password) {
      return res.status(400).json({ success: false, message: "Token dan password wajib diisi", data: null });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ success: false, message: "Password minimal 8 karakter", data: null });
    }

    const user = await User.findOne({
      where: {
        reset_password_token: token,
        reset_password_expiry: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Link reset password tidak valid atau sudah kadaluarsa. Silakan minta link baru.",
        data: null,
      });
    }

    user.password = await bcrypt.hash(password, 10);
    user.reset_password_token = null;
    user.reset_password_expiry = null;
    await user.save();

    return res.json({
      success: true,
      message: "Password berhasil direset. Silakan login dengan password baru Anda.",
      data: null,
    });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan pada server", data: null });
  }
};

export { loginUser, logoutUser, forgotPassword, resetPassword };