import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const FinesModel = sequelize.define("Fine", {
    id_user : {type: DataTypes.INTEGER, allowNull: false},
    id_borrowing: {type: DataTypes.INTEGER, allowNull: false, unique: true},
    days_late : {type: DataTypes.INTEGER, allowNull: false},
    amount : {type: DataTypes.DECIMAL(10,2), allowNull: false},
    status: {type: DataTypes.ENUM("belum_dibayar", "dibayar"), allowNull: false, defaultValue: "belum_dibayar"},
}, {
    tableName: "fines",
    timestamps: true,
})

export default FinesModel;