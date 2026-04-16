import { Sequelize } from "sequelize";

const sequelize = new Sequelize("ukk_peminjaman", "postgres", "Rann2410", {
    host: "localhost",
    dialect: "postgres",
})

export default sequelize;