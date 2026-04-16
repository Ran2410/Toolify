import axiosInstance from "./axiosInstance";

export const getBorrowings = () =>
  axiosInstance.get("/borrowings");

export const approveBorrowing = (id) =>
  axiosInstance.post(`/borrowings/${id}/approve`);

export const rejectBorrowing = (id) =>
  axiosInstance.post(`/borrowings/${id}/reject`);
