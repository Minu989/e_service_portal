// src/routes/RoleRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

function decodeSafe(token) {
  try { return jwtDecode(token); } catch { return null; }
}

export default function RoleRoute({ role, children }) {
  const token = localStorage.getItem("token");
  if (!token) return <Navigate to="/auth" replace />;

  const decoded = decodeSafe(token);
  if (!decoded) {
    localStorage.removeItem("token");
    return <Navigate to="/auth" replace />;
  }

  // Token expiry check
  const now = Math.floor(Date.now() / 1000);
  if (decoded.exp && decoded.exp < now) {
    localStorage.removeItem("token");
    return <Navigate to="/auth" replace />;
  }

  const userRole = String(decoded?.role || "").toLowerCase();
  if (!userRole) {
    localStorage.removeItem("token");
    return <Navigate to="/auth" replace />;
  }

  // If role mismatch, send to their correct dashboard
  if (userRole !== role) {
    return <Navigate to={`/${userRole}-dashboard`} replace />;
  }

  return children;
}
