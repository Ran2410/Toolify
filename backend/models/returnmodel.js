import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const ReturnModel = sequelize.define(
  "Return",
  {
    id_borrowing: { type: DataTypes.INTEGER, allowNull: false },
    id_user: { type: DataTypes.INTEGER, allowNull: false },
    returned_at: { type: DataTypes.DATE, allowNull: false },
    photo: { type: DataTypes.STRING, allowNull: false },
    note: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM("menunggu", "diterima", "ditolak"),
      allowNull: false,
      defaultValue: "menunggu",
    },
    verified_by: { type: DataTypes.INTEGER, allowNull: true },
    verified_at: { type: DataTypes.DATE, allowNull: true },
    reject_reason: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: "returns",
    timestamps: true,
  },
);

export default ReturnModel;
