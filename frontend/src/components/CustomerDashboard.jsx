import React, { useEffect, useState, useCallback, useRef } from "react";
import axiosInstance from "@/api/axiosInstance";
import { getCurrentUser } from "@/utils/auth";
import {
  Box, Button, Typography, Paper, CircularProgress, Divider
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";

import RequestDetailsModal from "@/components/RequestDetailsModal";
import EditLocationModal from "@/components/EditLocationModal";
import ProfileModal from "@/components/ProfileModal";

// ✅ Glow keyframes (only once)
const glowKeyframes = `
@keyframes glowPulseBlue {
  0%, 100% { box-shadow: 0 0 8px rgba(96,165,250,0.2); }
  50% { box-shadow: 0 0 20px rgba(96,165,250,0.6); }
}
@keyframes glowPulseYellow {
  0%, 100% { box-shadow: 0 0 8px rgba(253,224,71,0.2); }
  50% { box-shadow: 0 0 20px rgba(253,224,71,0.6); }
}
@keyframes glowPulseGreen {
  0%, 100% { box-shadow: 0 0 8px rgba(74,222,128,0.2); }
  50% { box-shadow: 0 0 20px rgba(74,222,128,0.6); }
}
@keyframes glowPulsePurple {
  0%, 100% { box-shadow: 0 0 8px rgba(168,85,247,0.2); }
  50% { box-shadow: 0 0 20px rgba(168,85,247,0.6); }
}
`;

if (!document.getElementById("glow-keyframes")) {
  const style = document.createElement("style");
  style.id = "glow-keyframes";
  style.innerHTML = glowKeyframes;
  document.head.appendChild(style);
}

const glass = {
  backgroundColor: "rgba(255,255,255,0.05)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "16px",
  color: "#fff",
  boxShadow: "0 4px 30px rgba(0,0,0,0.2)",
  p: 3,
  mb: 4,
};

const cardHover = {
  transition: "transform 0.3s ease, box-shadow 0.3s ease",
  "&:hover": {
    transform: "translateY(-6px)",
    boxShadow: "0 0 30px rgba(255,255,255,0.3)",
  },
};

const glowTotal = {
  animation: "glowPulseBlue 1.5s ease-in-out infinite",
  boxShadow: "0 0 12px rgba(96, 165, 250, 0.4)",
};

const glowPending = {
  animation: "glowPulseYellow 1.5s ease-in-out infinite",
  boxShadow: "0 0 12px rgba(253, 224, 71, 0.4)",
};

const glowAccepted = {
  animation: "glowPulseGreen 1.5s ease-in-out infinite",
  boxShadow: "0 0 12px rgba(74, 222, 128, 0.4)",
};

const glowCompleted = {
  animation: "glowPulsePurple 1.5s ease-in-out infinite",
  boxShadow: "0 0 12px rgba(168, 85, 247, 0.4)",
};

export default function CustomerDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const user = getCurrentUser();
  const username = user?.username || "";

  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(
        NET({
          el: vantaRef.current,
          THREE,
          mouseControls: true,
          touchControls: true,
          color: 0xffffff,
          backgroundColor: 0x0b0b1e,
        })
      );
    }
    return () => vantaEffect?.destroy();
  }, [vantaEffect]);

  const loadRequests = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    try {
      const res = await axiosInstance.get("/api/service-requests/");
      const mine = res.data.filter(
        (r) => (r.customer_name || "").toLowerCase() === username.toLowerCase()
      );
      setRequests(mine);
    } catch (err) {
      console.error("Error loading requests", err);
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this request?")) return;
    try {
      await axiosInstance.delete(`/api/service-requests/${id}/`);
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.error("Cancel failed", err);
      alert("Failed to cancel request.");
    }
  };

  return (
    <Box
      ref={vantaRef}
      sx={{
        minHeight: "100vh",
        py: 6,
        px: 3,
        color: "#fff",
        backgroundColor: "#0b0b1e",
        overflowY: "auto",
      }}
    >
      <Box sx={{ maxWidth: "lg", mx: "auto" }}>
        {/* Header */}
        <Box sx={{
          display: "flex", justifyContent: "space-between",
          alignItems: "center", mb: 4, flexWrap: "wrap", gap: 2
        }}>
          <Typography variant="h4" fontWeight={600}>My Service Requests</Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button onClick={() => navigate("/create-service-request")}
              sx={{
                borderRadius: 3, px: 2, py: 1, color: "#fff",
                background: "linear-gradient(90deg, #6c63ff, #f78fb3)", fontWeight: "bold",
                '&:hover': { background: "linear-gradient(90deg, #836fff, #ff9ad5)" }
              }}>+ New Request</Button>
            <Button onClick={() => setProfileOpen(true)}
              sx={{
                borderRadius: 3, px: 2, py: 1, color: "#fff",
                border: "1px solid rgba(255,255,255,0.4)", fontWeight: "bold",
                '&:hover': { backgroundColor: "rgba(255,255,255,0.1)" }
              }}>Profile</Button>
            <Button onClick={() => { localStorage.removeItem("token"); window.location.href = "/login"; }}
              sx={{
                borderRadius: 3, px: 2, py: 1, color: "#fff",
                border: "1px solid rgba(255,255,255,0.4)", fontWeight: "bold",
                '&:hover': { backgroundColor: "rgba(255,255,255,0.1)" }
              }}>Logout</Button>
          </Box>
        </Box>

        {/* Stat Cards */}
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 4 }}>
          <Paper sx={{ ...glass, ...glowTotal, ...cardHover, flex: 1 }}>
            <Typography variant="body2">👥 Total Requests</Typography>
            <Typography variant="h5">{requests.length}</Typography>
          </Paper>

          <Paper sx={{ ...glass, ...glowPending, ...cardHover, flex: 1 }}>
            <Typography variant="body2">⏳ Pending</Typography>
            <Typography variant="h5">
              {requests.filter((r) => r.status === "PENDING").length}
            </Typography>
          </Paper>

          <Paper sx={{ ...glass, ...glowAccepted, ...cardHover, flex: 1 }}>
            <Typography variant="body2">✅ Accepted</Typography>
            <Typography variant="h5">
              {requests.filter((r) => r.status === "ACCEPTED").length}
            </Typography>
          </Paper>

          <Paper sx={{ ...glass, ...glowCompleted, ...cardHover, flex: 1 }}>
            <Typography variant="body2">✔️ Completed</Typography>
            <Typography variant="h5">
              {requests.filter((r) => r.status === "COMPLETED").length}
            </Typography>
          </Paper>
        </Box>

        {/* Request List */}
        {loading ? (
          <Box textAlign="center" py={5}><CircularProgress sx={{ color: "#fff" }} /></Box>
        ) : requests.length === 0 ? (
          <Typography>No requests created yet.</Typography>
        ) : (
          requests.map((req) => (
            <Paper key={req.id} sx={glass}>
              <Typography variant="h6" fontWeight={600}>{req.title}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>{req.description}</Typography>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.1)", my: 1 }} />
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                Status: <b>{req.status}</b>
              </Typography>

              {req.status === "PENDING" && Array.isArray(req.available_slots) && (
                <>
                  <Typography variant="body2" sx={{ mt: 1 }}>Your Provided Time Slots:</Typography>
                  <ul>{req.available_slots.map((s, i) => (<li key={i}>{s}</li>))}</ul>
                  <Typography variant="body2">⏳ Waiting for technician to accept...</Typography>
                </>
              )}

              {req.status === "ACCEPTED" && req.chosen_slot && (
                <Typography variant="body2" sx={{ mt: 1 }}>
                  ✅ Scheduled for <b>{req.chosen_slot}</b>
                  {req.technician_name && <> with Technician: <b>{req.technician_name}</b></>}
                </Typography>
              )}

              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mt: 2 }}>
                <Button variant="outlined" size="small" sx={{ borderRadius: 2 }}
                  onClick={() => { setSelectedRequest(req); setViewOpen(true); }}>View Details</Button>
                <Button variant="outlined" size="small" sx={{ borderRadius: 2 }}
                  onClick={() => { setSelectedRequest(req); setEditOpen(true); }}>Edit Location</Button>
                <Button variant="outlined" size="small" color="error" sx={{ borderRadius: 2 }}
                  onClick={() => handleCancel(req.id)}>Cancel Request</Button>
              </Box>
            </Paper>
          ))
        )}

        {/* Modals */}
        <RequestDetailsModal
          open={viewOpen}
          onClose={() => setViewOpen(false)}
          request={selectedRequest}
          onEditLocation={() => {
            setViewOpen(false);
            setEditOpen(true);
          }}
          onCancel={() => handleCancel(selectedRequest.id)}
        />
        <EditLocationModal
          open={editOpen}
          onClose={() => setEditOpen(false)}
          request={selectedRequest}
          onSaved={({ lat, lng }) => {
            setRequests((prev) =>
              prev.map((r) => (r.id === selectedRequest.id ? { ...r, latitude: lat, longitude: lng } : r))
            );
          }}
        />
        <ProfileModal open={profileOpen} onClose={() => setProfileOpen(false)} user={user} />
      </Box>
    </Box>
  );
}
