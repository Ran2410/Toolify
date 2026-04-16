import axiosInstance from "./axiosInstance";

export const getReturns = () =>
  axiosInstance.get("/returning");

export const approveReturn = (id, payload) =>
  axiosInstance.post(`/returning/${id}/approve`, payload ?? {});

export const rejectReturn = (id, payload) =>
  axiosInstance.post(`/returning/${id}/reject`, payload);

export const resolveCompensation = (returnId, detailId, payload) =>
  axiosInstance.patch(`/returning/${returnId}/compensation/${detailId}/resolve`, payload);
