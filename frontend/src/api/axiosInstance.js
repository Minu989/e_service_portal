// src/api/axiosInstance.js
import axios from "axios";
import {
  getToken,
  getRefresh,
  setTokens,
  logoutUser,
} from "@/services/authService";

const BASE_URL = "http://localhost:8000";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach access token to every request
axiosInstance.interceptors.request.use(
  (config) => {
    const token = getToken(); // reads localStorage.getItem("token")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Refresh on 401 once, then retry original request
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If unauthorized and we haven't retried yet
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry
    ) {
      originalRequest._retry = true;

      try {
        const refresh = getRefresh(); // reads localStorage.getItem("refreshToken")
        if (!refresh) {
          logoutUser();
          return Promise.reject(error);
        }

        // Request new access token
        const res = await axios.post(`${BASE_URL}/auth/jwt/refresh/`, {
          refresh,
        });

        const newAccess = res.data?.access;
        if (!newAccess) {
          logoutUser();
          return Promise.reject(error);
        }

        // Save & apply token
        setTokens({ access: newAccess }); // stores under "token"
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${newAccess}`;
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;

        // Retry original request with new token
        return axiosInstance(originalRequest);
      } catch (refreshErr) {
        logoutUser(); // clear tokens and let app redirect to /auth
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
