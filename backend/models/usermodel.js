import { DataTypes } from "sequelize";
import sequelize from "../configs/postgresql.js";

const User = sequelize.define("User", {
    name : {type: DataTypes.STRING, allowNull: false},
    email : {type: DataTypes.STRING, allowNull: false, unique: true},
    password : {type: DataTypes.STRING, allowNull: false},
    role : {type: DataTypes.ENUM('admin', 'petugas', 'user'), allowNull: false, defaultValue: 'user'},
    image : {type: DataTypes.STRING, allowNull: true},
    isActive : {type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true},
    reset_password_token : {type: DataTypes.STRING, allowNull: true},
    reset_password_expiry : {type: DataTypes.DATE, allowNull: true},
}, {
    tableName: "users",
    timestamps: true,
})

export default User;