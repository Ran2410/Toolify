import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const BorrowingDetailModel = sequelize.define("BorrowingDetail", {
    id_borrowing : {type: DataTypes.INTEGER, allowNull: false},
    id_detail_item : {type: DataTypes.INTEGER, allowNull: false},
}, {
    tableName: "borrowing_details",
    timestamps: true,
})

export default BorrowingDetailModel;