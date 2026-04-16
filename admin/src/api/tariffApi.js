import axiosInstance from "./axiosInstance";

export const getTariffs = () =>
  axiosInstance.get("/admin/tariffs");

export const createTariff = (payload) =>
  axiosInstance.post("/admin/tariffs", payload);

export const updateTariff = (id, payload) =>
  axiosInstance.put(`/admin/tariffs/${id}`, payload);

export const deleteTariff = (id) =>
  axiosInstance.delete(`/admin/tariffs/${id}`);
