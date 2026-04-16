import ActivityLog from "../models/activitylogmodel.js";
import User from "../models/usermodel.js";

export const listActivityLogs = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit ?? "100", 10), 500);
    const offset = parseInt(req.query.offset ?? "0", 10);

    const { count, rows } = await ActivityLog.findAndCountAll({
      include: [{ model: User, as: "user", attributes: ["id", "name", "role"] }],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });

    return res.json({
      success: true,
      message: "Berhasil mengambil log aktivitas",
      data: { total: count, logs: rows },
    });
  } catch (error) {
    console.error("List activity logs error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};
