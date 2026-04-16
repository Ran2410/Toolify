import axiosInstance from "./axiosInstance";

export const getDashboardStats = () => axiosInstance.get("/admin/dashboard/stats");
