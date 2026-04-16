import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const Category = sequelize.define("Category", {
    name : {type: DataTypes.STRING, allowNull: false, unique: true},
}, {
    tableName: "categories",
    timestamps: true,
})

export default Category;