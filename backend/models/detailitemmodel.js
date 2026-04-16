import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const DetailItem = sequelize.define("DetailItem", {
    id_item : {type: DataTypes.INTEGER, allowNull: false},
    code_unit : {type: DataTypes.STRING, allowNull: false, unique: true},
    condition : {type: DataTypes.ENUM('baik', 'rusak'), allowNull: false, defaultValue: 'baik'},
    status : {type: DataTypes.ENUM('tersedia', 'dipinjam', 'hilang', 'rusak'), allowNull: false, defaultValue: 'tersedia'},
}, {
    tableName: "detail_items",
    timestamps: true,
})

export default DetailItem;