import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginApi, logoutApi } from "../api/authApi";

export default function useAuth() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await loginApi(email, password);
      if (res.success) {
        localStorage.setItem("token", res.data.token);
        navigate("/dashboard");
      } else {
        setError(res.message || "Login gagal");
      }
    } catch (err) {
      const msg =
        err.response?.data?.message || "Terjadi kesalahan, coba lagi.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      // tetap logout meskipun API error
    } finally {
      localStorage.removeItem("token");
      navigate("/login");
    }
  };

  return { login, logout, loading, error };
}
