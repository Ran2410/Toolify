  import "dotenv/config";
  import express from "express";
  import cors from "cors";
  import sequelize from "./configs/postgresql.js";
  import "./models/relations.js";
  import authRoutes from "./routes/authroutes.js"
  import adminUserRouter from "./routes/userroutes.js";
  import seedUsers from "./seeders/userseeder.js";
  import categoryRouter from "./routes/categoryroutes.js";
  import itemsRouter from "./routes/itemsroutes.js";
  import detailItemsRouter from "./routes/detailitemsroutes.js";
  import borrowingRouter from "./routes/borrowingroutes.js";
  import returnRouter from "./routes/returnroutes.js";
  import tariffRouter from "./routes/tariffroutes.js"
  import activityLogRouter from "./routes/activitylogroutes.js"
  import finesRouter from "./routes/finesroutes.js"
  import dashboardRouter from "./routes/dashboardroutes.js"
  import "./cron/fineScheduller.js";
  import path from "path";
  import { fileURLToPath } from "url";

  const app = express();
  const PORT = process.env.PORT || 5000;
  const TIMEZONE = process.env.TIMEZONE || "Asia/Jakarta";

  app.use(cors());
  app.use(express.json({
    limit: "50mb",
    verify: (req, res, buf) => {
      req.rawBody = buf;
    }
  }));
  app.use(express.urlencoded({ extended: true }));

  const startServer = async () => {
    try {
      await sequelize.authenticate();
      console.log("Database connected successfully.");

      await sequelize.sync({ alter: true });
      console.log("Database synchronized.");

      await seedUsers();

      app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
      });

      app.listen(TIMEZONE, () => {
        console.log(`Server is running on timezone ${TIMEZONE}`);
      })

    } catch (error) {
      console.error("Unable to start server:", error);
    }
  };
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const uploadsDir = path.join(__dirname, "uploads")

  app.use("/uploads", express.static(uploadsDir));
  app.use("/api/users", authRoutes);
  app.use("/api/admin/users", adminUserRouter);
  app.use("/api/admin/categories", categoryRouter);
  app.use("/api/admin/items", itemsRouter);   
  app.use("/api/admin/detail_items", detailItemsRouter);
  app.use("/api/borrowings", borrowingRouter);
  app.use("/api/returning", returnRouter);
  app.use("/api/admin/tariffs", tariffRouter);
  app.use("/api/admin/activity-logs", activityLogRouter);
  app.use("/api/admin/fines", finesRouter);
  app.use("/api/admin/dashboard", dashboardRouter);

  startServer();
