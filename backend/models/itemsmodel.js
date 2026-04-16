import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const Items = sequelize.define("Items", {
    name : {type: DataTypes.STRING, allowNull: false},
    description : {type: DataTypes.TEXT, allowNull: true},
    total_quantity : {type: DataTypes.INTEGER, allowNull: false},
    image : {type: DataTypes.STRING, allowNull: true},
    id_category : {type: DataTypes.INTEGER, allowNull: false},
    price : {type: DataTypes.DECIMAL(15,2), allowNull: false, defaultValue: 0},
}, {
    tableName: "items",
    timestamps: true,
})

export default Items;