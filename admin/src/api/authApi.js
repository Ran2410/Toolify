import axiosInstance from "./axiosInstance";

/**
 * Login user
 * POST /api/users/login
 * @param {string} email
 * @param {string} password
 */
export const loginApi = async (email, password) => {
  const response = await axiosInstance.post("/users/login", { email, password });
  return response.data; // { success, message, data: { token } }
};

/**
 * Logout user
 * POST /api/users/logout
 */
export const logoutApi = async () => {
  const response = await axiosInstance.post("/users/logout");
  return response.data;
};

/**
 * Get current logged-in user profile
 * GET /api/users/me
 */
export const getMeApi = async () => {
  const response = await axiosInstance.get("/users/me");
  return response.data;
};
