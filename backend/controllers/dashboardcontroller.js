import { QueryTypes } from "sequelize";
import sequelize from "../configs/postgresql.js";
import Borrowing from "../models/borrowingmodel.js";
import ReturnModel from "../models/returnmodel.js";
import User from "../models/usermodel.js";
import Items from "../models/itemsmodel.js";

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const getDashboardStats = async (req, res) => {
  try {
    const [rawMonthly, topItems, finesStats, totalBorrowings, totalReturns, totalUsers, totalItems] =
      await Promise.all([
        // Peminjaman per bulan (12 bulan terakhir)
        sequelize.query(
          `SELECT
            TO_CHAR(DATE_TRUNC('month', borrowed_at), 'YYYY-MM') AS month,
            COUNT(*)::int AS count
           FROM borrowings
           WHERE borrowed_at >= DATE_TRUNC('month', NOW()) - INTERVAL '11 months'
           GROUP BY DATE_TRUNC('month', borrowed_at)
           ORDER BY DATE_TRUNC('month', borrowed_at)`,
          { type: QueryTypes.SELECT }
        ),

        // Top 5 alat paling sering dipinjam
        sequelize.query(
          `SELECT i.id, i.name, i.image, COUNT(bd.id)::int AS count
           FROM borrowing_details bd
           JOIN detail_items di ON bd.id_detail_item = di.id
           JOIN items i ON di.id_item = i.id
           GROUP BY i.id, i.name, i.image
           ORDER BY count DESC
           LIMIT 5`,
          { type: QueryTypes.SELECT }
        ),

        // Ringkasan denda bulan ini
        sequelize.query(
          `SELECT
            COALESCE(SUM(CASE WHEN status = 'dibayar' THEN amount ELSE 0 END), 0)::numeric AS collected,
            COUNT(CASE WHEN status = 'dibayar' THEN 1 END)::int AS "collectedCount",
            COALESCE(SUM(CASE WHEN status = 'belum_dibayar' THEN amount ELSE 0 END), 0)::numeric AS pending,
            COUNT(CASE WHEN status = 'belum_dibayar' THEN 1 END)::int AS "pendingCount"
           FROM fines
           WHERE DATE_TRUNC('month', "createdAt") = DATE_TRUNC('month', NOW())`,
          { type: QueryTypes.SELECT }
        ),

        Borrowing.count(),
        ReturnModel.count(),
        User.count({ where: { role: "user" } }),
        Items.count(),
      ]);

    // Bangun array 12 bulan lengkap, isi 0 untuk bulan tanpa data
    const now = new Date();
    const borrowingsPerMonth = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = `${MONTH_LABELS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`;
      const found = rawMonthly.find((r) => r.month === key);
      return { month: key, label, count: found ? found.count : 0 };
    });

    const finesThisMonth = finesStats[0] ?? {
      collected: 0,
      collectedCount: 0,
      pending: 0,
      pendingCount: 0,
    };

    return res.json({
      success: true,
      message: "Berhasil mengambil statistik dashboard",
      data: {
        borrowingsPerMonth,
        topItems,
        finesThisMonth,
        totals: {
          borrowings: totalBorrowings,
          returns: totalReturns,
          users: totalUsers,
          items: totalItems,
        },
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

export { getDashboardStats };
