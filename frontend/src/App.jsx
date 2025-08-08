// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Components
import CustomerDashboard from "./components/CustomerDashboard";
import AdminDashboard from "./components/AdminDashboard";
import TechnicianDashboard from "./components/TechnicianDashboard";
import CreateServiceRequest from "./components/CreateServiceRequest";

// Role Guard
import RoleRoute from "./routes/RoleRoute";

export default function App() {
  return (
    <Routes>
      {/* Root -> login */}
      <Route index element={<Navigate to="/auth" />} />

      {/* Public */}
      <Route path="/auth" element={<Login />} />
      <Route path="/register" element={<Signup />} />

      {/* Customer */}
      <Route
        path="/customer-dashboard"
        element={
          <RoleRoute role="customer">
            <CustomerDashboard />
          </RoleRoute>
        }
      />
      <Route
        path="/create-service-request"
        element={
          <RoleRoute role="customer">
            <CreateServiceRequest />
          </RoleRoute>
        }
      />

      {/* Technician */}
      <Route
        path="/technician-dashboard"
        element={
          <RoleRoute role="technician">
            <TechnicianDashboard />
          </RoleRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin-dashboard"
        element={
          <RoleRoute role="admin">
            <AdminDashboard />
          </RoleRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/auth" />} />
    </Routes>
  );
}
