import { DataTypes } from "sequelize";
import sequelize from "../configs/postgresql.js";

const ActivityLog = sequelize.define("ActivityLog", {
  id_user: { type: DataTypes.INTEGER, allowNull: true },
  action: { type: DataTypes.STRING, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: true },
  ip_address: { type: DataTypes.STRING, allowNull: true },
}, {
  tableName: "activity_logs",
  timestamps: true,
  updatedAt: false,
});

export default ActivityLog;
