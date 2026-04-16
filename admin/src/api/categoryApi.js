import axiosInstance from "./axiosInstance";

export const getCategories = () =>
  axiosInstance.get("/admin/categories");

export const createCategory = (name) =>
  axiosInstance.post("/admin/categories", { name });

export const updateCategory = (id, name) =>
  axiosInstance.put(`/admin/categories/${id}`, { name });

export const deleteCategory = (id) =>
  axiosInstance.delete(`/admin/categories/${id}`);
