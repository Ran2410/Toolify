import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const BorrowingModel = sequelize.define("Borrowing", {
    id_user : {type: DataTypes.INTEGER, allowNull: false},
    borrowed_at: {type: DataTypes.DATE, allowNull: false},
    returned_at : {type: DataTypes.DATE, allowNull: true},
    due_date : {type: DataTypes.DATE, allowNull: false},
    status : {type: DataTypes.ENUM('menunggu', 'disetujui', 'ditolak', 'selesai'), allowNull: false, defaultValue: 'menunggu'},
},{
    tableName: "borrowings",
    timestamps: true,
})

export default BorrowingModel;