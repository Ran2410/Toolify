import sequelize from "../configs/postgresql.js";
import { DataTypes } from "sequelize";

const TariffModel = sequelize.define("Tariff", {
    name : {type: DataTypes.STRING, allowNull: false},
    effectiveDate : {type: DataTypes.DATEONLY, allowNull: false},
    value : {type: DataTypes.DECIMAL(10, 2), allowNull: false},
    isActive : {type: DataTypes.BOOLEAN, defaultValue: true},
},{
    tableName: "tariffs",
    timestamps: true,
})

export default TariffModel;