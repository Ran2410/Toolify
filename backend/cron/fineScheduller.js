import cron from "node-cron";
import FinesModel from "../models/finesmodel.js";
import BorrowingModel from "../models/borrowingmodel.js";
import TariffModel from "../models/tariffmodel.js";
import { Op } from "sequelize";

const calculate = async () => {
  try {
    const tariff = await TariffModel.findOne({
      where: { isActive: true },
      order: [["effectiveDate", "DESC"]],
    });

    if (!tariff) {
      console.log("Cron denda: tarif aktif tidak ditemukan");
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const borrowings = await BorrowingModel.findAll({
      where: {
        status: "disetujui",
        returned_at: null,
        due_date: { [Op.lt]: today },
      },
    });

    for (const borrow of borrowings) {
      const due = new Date(borrow.due_date);
      due.setHours(0, 0, 0, 0);

      const daysLate = Math.floor(
        (today - due) / (1000 * 60 * 60 * 24)
      );

      if (daysLate <= 0) continue;

      const amount = daysLate * Number(tariff.value);

      await FinesModel.upsert({
        id_user: borrow.id_user,
        id_borrowing: borrow.id,
        days_late: daysLate,
        amount,
        status: "belum_dibayar",
      });
    }

    console.log("Cron denda: kalkulasi selesai");
  } catch (error) {
    console.error("Error kalkulasi denda (cron):", error);
  }
};

cron.schedule("*/ * * * *", calculate);

export default calculate;
