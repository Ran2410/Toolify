import axiosInstance from "./axiosInstance";

export const getFines = () => axiosInstance.get("/admin/fines");

export const markFinePaid = (id) => axiosInstance.patch(`/admin/fines/${id}/pay`);
