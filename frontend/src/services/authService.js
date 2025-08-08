// src/services/authService.js
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const API_BASE = "http://localhost:8000";

export const REGISTER_CUSTOMER = `${API_BASE}/auth/users/`;                 // Djoser
export const REGISTER_TECHNICIAN = `${API_BASE}/api/register-technician/`;  // Custom view
export const LOGIN_URL = `${API_BASE}/auth/jwt/create/`;                    // Custom JWT view

export const getToken = () => localStorage.getItem("token") || null;
export const getRefresh = () => localStorage.getItem("refreshToken") || null;

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem("token", access);
  if (refresh) localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("token");
  localStorage.removeItem("refreshToken");
}

export function decodeTokenSafe(token) {
  try {
    return token ? jwtDecode(token) : null;
  } catch {
    return null;
  }
}

export function getCurrentUser() {
  return decodeTokenSafe(getToken());
}

export function authHeader() {
  const t = getToken();
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// ✅ Intelligent registration
export async function registerUser(payload) {
  const isTech = payload?.role === "technician";
  const url = isTech ? REGISTER_TECHNICIAN : REGISTER_CUSTOMER;
  const res = await axios.post(url, payload);
  return res.data;
}

export async function loginUser(username, password) {
  const res = await axios.post(LOGIN_URL, { username, password });
  const { access, refresh } = res.data || {};
  setTokens({ access, refresh });
  return decodeTokenSafe(access);
}

export function logoutUser() {
  clearTokens();
}

export async function getProtectedData(url) {
  const res = await axios.get(`${API_BASE}${url}`, { headers: authHeader() });
  return res.data;
}
