import axiosInstance from "./axiosInstance";

export const getUsers = () =>
  axiosInstance.get("/admin/users");

export const getUserById = (id) =>
  axiosInstance.get(`/admin/users/${id}`);

export const createUser = (formData) =>
  axiosInstance.post("/admin/users", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateUser = (id, formData) =>
  axiosInstance.put(`/admin/users/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteUser = (id) =>
  axiosInstance.delete(`/admin/users/${id}`);
