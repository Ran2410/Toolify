import axiosInstance from "./axiosInstance";

export const getUnits = (itemId) =>
  axiosInstance.get(`/admin/detail_items/item/${itemId}`);

export const createUnit = (data) =>
  axiosInstance.post("/admin/detail_items", data);

export const generateUnits = (data) =>
  axiosInstance.post("/admin/detail_items/generate", data);

export const updateUnit = (id, data) =>
  axiosInstance.put(`/admin/detail_items/${id}`, data);

export const deleteUnit = (id) =>
  axiosInstance.delete(`/admin/detail_items/${id}`);
