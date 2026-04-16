import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const ReturnDetailModel = sequelize.define(
  "ReturnDetail",
  {
    id_return: { type: DataTypes.INTEGER, allowNull: false },
    id_detail_item: { type: DataTypes.INTEGER, allowNull: false },
    reported_status: {
      type: DataTypes.ENUM("baik", "rusak", "hilang"),
      allowNull: true,
      defaultValue: null,
    },
    compensation_type: {
      type: DataTypes.ENUM("ganti_barang", "ganti_uang"),
      allowNull: true,
      defaultValue: null,
    },
    compensation_amount: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: null,
    },
    compensation_status: {
      type: DataTypes.ENUM("menunggu", "selesai"),
      allowNull: true,
      defaultValue: null,
    },
  },
  {
    tableName: "return_details",
    timestamps: true,
  },
);

export default ReturnDetailModel;
