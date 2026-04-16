import axiosInstance from "./axiosInstance";

export const API_BASE =
  import.meta.env.VITE_API_URL?.replace("/api", "") ?? "http://localhost:5000";

export const getItems = () =>
  axiosInstance.get("/admin/items");

export const createItem = (formData) =>
  axiosInstance.post("/admin/items", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateItem = (id, formData) =>
  axiosInstance.put(`/admin/items/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteItem = (id) =>
  axiosInstance.delete(`/admin/items/${id}`);
