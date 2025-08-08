// src/pages/AdminDashboard.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  Box, Typography, Paper, IconButton, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent,
  DialogActions, Button, Snackbar, Alert
} from "@mui/material";
import { PieChart, Pie, Cell, Tooltip as PieTooltip } from "recharts";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import CloseIcon from "@mui/icons-material/Close";
import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";

import axiosInstance from "@/api/axiosInstance";
import { getCurrentUser } from "@/services/authService";

// Glow animation keyframes
const glowKeyframes = `
@keyframes glowBlue { 0%,100%{box-shadow:0 0 8px rgba(96,165,250,0.2);}50%{box-shadow:0 0 20px rgba(96,165,250,0.6);} }
@keyframes glowGreen { 0%,100%{box-shadow:0 0 8px rgba(74,222,128,0.2);}50%{box-shadow:0 0 20px rgba(74,222,128,0.6);} }
@keyframes glowPurple { 0%,100%{box-shadow:0 0 8px rgba(168,85,247,0.2);}50%{box-shadow:0 0 20px rgba(168,85,247,0.6);} }
@keyframes glowYellow { 0%,100%{box-shadow:0 0 8px rgba(253,224,71,0.2);}50%{box-shadow:0 0 20px rgba(253,224,71,0.6);} }
`;
if (!document.getElementById("admin-glow-keyframes")) {
  const style = document.createElement("style");
  style.id = "admin-glow-keyframes";
  style.innerHTML = glowKeyframes;
  document.head.appendChild(style);
}

const glowStyle = (color) => ({
  animation: `${color} 1.8s ease-in-out infinite`,
  boxShadow: "0 0 12px rgba(255,255,255,0.2)",
  background: "#1e1e2f",
  transition: "transform 0.3s ease",
  "&:hover": {
    transform: "translateY(-4px)"
  }
});

export default function AdminDashboard() {
  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);

  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedModal, setSelectedModal] = useState(null);
  const [filterValue, setFilterValue] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  const user = getCurrentUser();

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(NET({
        el: vantaRef.current,
        THREE,
        color: 0xffffff,
        backgroundColor: 0x0f0f1f,
        mouseControls: true,
        touchControls: true,
      }));
    }
    return () => vantaEffect?.destroy();
  }, [vantaEffect]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [userRes, requestRes] = await Promise.all([
        axiosInstance.get("/auth/users/"),
        axiosInstance.get("/api/service-requests/"),
      ]);
      setUsers(userRes.data || []);
      setRequests(requestRes.data || []);
    } catch (err) {
      setSnackbar({ open: true, message: "Failed to load data", severity: "error" });
    }
  };

  const filteredUsers = users.filter((u) =>
    filterValue === "" || (u.role && u.role.toLowerCase() === filterValue)
  );

  const filteredRequests = requests.filter((r) =>
    filterValue === "" || r.status === filterValue
  );

  const filteredActivities = requests.filter((r) => {
    if (filterValue === "admin") return true;
    if (filterValue === "technician") return !!r.technician_name;
    if (filterValue === "customer") return !!r.customer_name;
    return true;
  });

  const dailyCount = {};
  requests.forEach((r) => {
    const day = new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    dailyCount[day] = (dailyCount[day] || 0) + 1;
  });
  const barData = Object.entries(dailyCount).map(([date, count]) => ({ date, count }));

  const pieData = [
    { name: "Pending", value: requests.filter((r) => r.status === "PENDING").length },
    { name: "Accepted", value: requests.filter((r) => r.status === "ACCEPTED").length },
    { name: "Declined", value: requests.filter((r) => r.status === "DECLINED").length },
    { name: "Completed", value: requests.filter((r) => r.status === "COMPLETED").length },
  ];
  const colors = ["#facc15", "#4ade80", "#f87171", "#60a5fa"];

  return (
    <Box ref={vantaRef} sx={{ minHeight: "100vh", p: 4, backgroundColor: "#0f0f1f", color: "#fff" }}>
      <Typography variant="h4" fontWeight={700} mb={1}>Admin Dashboard</Typography>
      <Typography mb={3}>Manage users, view service requests, and monitor activity.</Typography>

      {/* 🔳 Summary Cards with Glow */}
      <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 4 }}>
        <Paper sx={{ p: 3, flex: 1, borderRadius: 3, cursor: "pointer", ...glowStyle("glowBlue") }} onClick={() => { setSelectedModal("users"); setFilterValue(""); }}>
          <Typography variant="body2" sx={{ color: "#cbd5e1", fontWeight: 600 }}>👥 Total Users</Typography>
          <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700 }}>{users.length}</Typography>
        </Paper>
        <Paper sx={{ p: 3, flex: 1, borderRadius: 3, cursor: "pointer", ...glowStyle("glowYellow") }} onClick={() => { setSelectedModal("requests"); setFilterValue(""); }}>
          <Typography variant="body2" sx={{ color: "#cbd5e1", fontWeight: 600 }}>📝 Total Requests</Typography>
          <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700 }}>{requests.length}</Typography>
        </Paper>
        <Paper sx={{ p: 3, flex: 1, borderRadius: 3, cursor: "pointer", ...glowStyle("glowPurple") }} onClick={() => { setSelectedModal("activity"); setFilterValue(""); }}>
          <Typography variant="body2" sx={{ color: "#cbd5e1", fontWeight: 600 }}>🕓 Activity</Typography>
          <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700 }}>+ {requests.length} Events</Typography>
        </Paper>
        <Paper sx={{ p: 3, flex: 1, borderRadius: 3, cursor: "pointer", ...glowStyle("glowGreen") }}>
          <Typography variant="body2" sx={{ color: "#cbd5e1", fontWeight: 600 }}>✔️ Completed</Typography>
          <Typography variant="h5" sx={{ color: "#fff", fontWeight: 700 }}>{requests.filter(r => r.status === "COMPLETED").length}</Typography>
        </Paper>
      </Box>

      {/* 📊 Charts */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
        {/* Bar Chart */}
        <Paper sx={{
          backgroundColor: "#1e1e2f",
          p: 3,
          flex: 1,
          minWidth: 300,
          borderRadius: 3,
          border: "1px solid rgba(255,255,255,0.1)"
        }}>
          <Typography variant="h6" mb={2} sx={{ color: "#fff", fontWeight: 600 }}>
            📊 Requests per Day
          </Typography>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="date" stroke="#fff" />
              <YAxis stroke="#fff" />
              <Tooltip contentStyle={{ backgroundColor: "#111", border: "none" }} />
              <Bar dataKey="count" fill="#60a5fa" />
            </BarChart>
          </ResponsiveContainer>
        </Paper>
        {/* Pie Chart */}
        <Paper sx={{
  backgroundColor: "#1e1e2f",
  p: 3,
  flex: 1,
  minWidth: 300,
  borderRadius: 3,
  border: "1px solid rgba(255,255,255,0.1)"
}}>
  <Typography variant="h6" mb={2} sx={{ color: "#fff", fontWeight: 600 }}>
    ✅ Task Completion
  </Typography>

  <ResponsiveContainer width="100%" height={240}>
    <PieChart>
      <Pie
        data={pieData}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={80}
        innerRadius={40}
        label={({ name, percent }) =>
          `${name}: ${(percent * 100).toFixed(0)}%`
        }
        labelLine={true}
      >
        {pieData.map((entry, index) => (
          <Cell key={index} fill={colors[index % colors.length]} />
        ))}
      </Pie>
      <PieTooltip />
    </PieChart>
  </ResponsiveContainer>

  {/* ✅ Manual Legend */}
  <Box mt={2}>
    {pieData.map((entry, index) => (
      <Box key={index} sx={{ display: "flex", alignItems: "center", mb: 0.5 }}>
        <Box sx={{
          width: 14,
          height: 14,
          backgroundColor: colors[index % colors.length],
          borderRadius: "50%",
          mr: 1
        }} />
        <Typography variant="body2" sx={{ color: "#e5e5e5" }}>
          {entry.name}: {entry.value}
        </Typography>
      </Box>
    ))}
  </Box>
</Paper>


      </Box>

      {/* Modals and other UI will follow after this */}
      {/* ... keep your modals & snackbar from your last version as-is ... */}
    </Box>
  );
}
