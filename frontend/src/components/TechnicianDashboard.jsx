import React, { useEffect, useState, useRef } from "react";
import {
  Box, Typography, Paper, CircularProgress, List, ListItem,
  ListItemAvatar, ListItemText, Avatar, Chip, Button,
  Select, MenuItem, FormControl, Dialog, DialogTitle,
  DialogContent, DialogActions, IconButton, TextField, Snackbar, Alert
} from "@mui/material";

import EngineeringIcon from "@mui/icons-material/Engineering";
import LogoutIcon from "@mui/icons-material/Logout";
import CloseIcon from "@mui/icons-material/Close";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";

import "leaflet/dist/leaflet.css";
import { getCurrentUser, logoutUser } from "@/services/authService";
import axiosInstance from "@/api/axiosInstance";
import { useNavigate } from "react-router-dom";

// Fix Leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

// Glow Keyframes
const glowKeyframes = `
@keyframes glowBlue { 0%,100%{box-shadow:0 0 8px rgba(59,130,246,0.2);}50%{box-shadow:0 0 20px rgba(59,130,246,0.6);} }
@keyframes glowYellow { 0%,100%{box-shadow:0 0 8px rgba(253,224,71,0.2);}50%{box-shadow:0 0 20px rgba(253,224,71,0.6);} }
@keyframes glowRed { 0%,100%{box-shadow:0 0 8px rgba(239,68,68,0.2);}50%{box-shadow:0 0 20px rgba(239,68,68,0.6);} }
@keyframes glowGreen { 0%,100%{box-shadow:0 0 8px rgba(34,197,94,0.2);}50%{box-shadow:0 0 20px rgba(34,197,94,0.6);} }
`;
if (!document.getElementById("glow-tech")) {
  const style = document.createElement("style");
  style.id = "glow-tech";
  style.innerHTML = glowKeyframes;
  document.head.appendChild(style);
}

const cardHover = {
  transition: "transform 0.3s ease",
  "&:hover": { transform: "translateY(-5px)" },
};
const glowAssigned = { animation: "glowBlue 1.8s ease-in-out infinite" };
const glowAccepted = { animation: "glowYellow 1.8s ease-in-out infinite" };
const glowDeclined = { animation: "glowRed 1.8s ease-in-out infinite" };
const glowCompleted = { animation: "glowGreen 1.8s ease-in-out infinite" };

const glass = {
  backgroundColor: "rgba(255, 255, 255, 0.05)",
  backdropFilter: "blur(20px)",
  border: "1px solid rgba(255, 255, 255, 0.1)",
  borderRadius: "16px",
  color: "#fff",
  boxShadow: "0 4px 30px rgba(0,0,0,0.2)",
  p: 3,
  mb: 4,
};

export default function TechnicianDashboard() {
  const user = getCurrentUser();
  const userId = user?.user_id;
  const navigate = useNavigate();

  const [assignedRequests, setAssignedRequests] = useState([]);
  const [availableRequests, setAvailableRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slotSelections, setSlotSelections] = useState({});
  const [declineModal, setDeclineModal] = useState({ open: false, requestId: null });
  const [declineReason, setDeclineReason] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(NET({
        el: vantaRef.current,
        THREE,
        mouseControls: true,
        touchControls: true,
        color: 0xffffff,
        backgroundColor: 0x0b0b1e,
      }));
    }
    return () => vantaEffect?.destroy();
  }, [vantaEffect]);

  useEffect(() => {
    if (!userId) {
      navigate('/auth');
      return;
    }
    fetchRequests();
  }, [userId]);

  const fetchRequests = async () => {
    try {
      const res = await axiosInstance.get("/api/service-requests/");
      const all = Array.isArray(res.data) ? res.data : [];
      const assigned = all.filter(r => r.technician === userId);
      const available = all.filter(r => !r.technician && r.status === "PENDING");
      setAssignedRequests(assigned);
      setAvailableRequests(available);
    } catch (err) {
      console.error("Error fetching requests", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSlotChange = (id, value) => {
    setSlotSelections(prev => ({ ...prev, [id]: value }));
  };

  const handleAccept = async (id) => {
    const selected = slotSelections[id];
    if (!selected) return alert("Select a time slot first.");
    try {
      await axiosInstance.post(`/api/service-requests/${id}/accept/`, {
        time_slot: selected,
      });
      await fetchRequests();
    } catch (err) {
      alert(err?.response?.data?.error || "Accept failed");
    }
  };

  const handleDeclinePrompt = (id) => {
    setDeclineModal({ open: true, requestId: id });
    setDeclineReason("");
  };

  const confirmDecline = async () => {
    if (!declineReason.trim()) {
      alert("Please provide a reason.");
      return;
    }
    try {
      await axiosInstance.post(`/api/service-requests/${declineModal.requestId}/decline/`, {
        reason: declineReason.trim()
      });
      setSnackbar({ open: true, message: "Declined with reason", severity: "info" });
      setDeclineModal({ open: false, requestId: null });
      await fetchRequests();
    } catch (err) {
      alert("Failed to decline.");
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this accepted request?")) return;
    try {
      await axiosInstance.delete(`/api/service-requests/${id}/`);
      await fetchRequests();
    } catch (err) {
      alert("Cancel failed.");
    }
  };

  const handleComplete = async (id) => {
    try {
      await axiosInstance.post(`/api/service-requests/${id}/complete/`);
      setSnackbar({ open: true, message: "Marked as completed.", severity: "success" });
      await fetchRequests();
    } catch (err) {
      setSnackbar({
        open: true,
        message: err?.response?.data?.error || "Failed to complete request",
        severity: "error",
      });
    }
  };

  const statusColor = (status) => {
    if (status === "ACCEPTED") return "#4caf50";
    if (status === "PENDING") return "#ff9800";
    return "#9e9e9e";
  };

  const completed = assignedRequests.filter(r => r.status === "COMPLETED");
  const accepted = assignedRequests.filter(r => r.status === "ACCEPTED");
  const declined = assignedRequests.filter(r => r.status === "DECLINED");

  const renderRequest = (req, isAssigned) => (
    <ListItem key={req.id} sx={{ py: 2, alignItems: "flex-start" }}>
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: "rgba(255,255,255,0.1)" }}>
          <EngineeringIcon />
        </Avatar>
      </ListItemAvatar>

      <ListItemText
        primary={
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>{req.title}</Typography>
            <Chip label={req.status} size="small" sx={{ bgcolor: statusColor(req.status), color: "#fff" }} />
          </Box>
        }
        secondary={
          <Box sx={{ color: "#ddd", mt: 1 }}>
            <Typography variant="body2">{req.description}</Typography>
            <Typography variant="caption">Customer: <b>{req.customer_name}</b></Typography>
            <Typography variant="caption" display="block">Contact: <b>{req.customer_contact_number}</b></Typography>
            <Typography variant="caption" display="block">Address: {req.customer_address || "N/A"}</Typography>

            {req.latitude && req.longitude && (
              <Box mt={2}>
                <MapContainer
                  center={[req.latitude, req.longitude]}
                  zoom={15}
                  scrollWheelZoom={false}
                  style={{ height: 180, width: "100%", borderRadius: 8 }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[req.latitude, req.longitude]}>
                    <Popup>Customer Location</Popup>
                  </Marker>
                </MapContainer>
              </Box>
            )}

            {req.chosen_slot && (
              <Typography variant="caption" display="block" mt={1}>
                Slot: <b>{req.chosen_slot}</b>
              </Typography>
            )}
          </Box>
        }
      />

      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {isAssigned ? (
          req.status === "ACCEPTED" ? (
            <>
              <Button onClick={() => handleComplete(req.id)} color="success" variant="contained">Mark Completed</Button>
              <Button onClick={() => handleCancel(req.id)} color="error" variant="outlined">Cancel</Button>
            </>
          ) : (
            <Button onClick={() => handleDeclinePrompt(req.id)} color="error" variant="outlined">Decline</Button>
          )
        ) : (
          <>
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <Select
                value={slotSelections[req.id] || ""}
                onChange={(e) => handleSelectSlotChange(req.id, e.target.value)}
                displayEmpty
                sx={{ color: "#fff" }}
              >
                <MenuItem value="" disabled>Select Slot</MenuItem>
                {(req.available_slots || []).map((slot, i) => (
                  <MenuItem key={i} value={slot}>{slot}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button onClick={() => handleAccept(req.id)} color="success" variant="outlined">Accept</Button>
            <Button onClick={() => handleDeclinePrompt(req.id)} color="error" variant="outlined">Decline</Button>
          </>
        )}
      </Box>
    </ListItem>
  );

  return (
    <Box ref={vantaRef} sx={{ minHeight: "100vh", backgroundColor: "#0b0b1e", py: 6, px: 3, color: "#fff" }}>
      <Box sx={{ maxWidth: "lg", mx: "auto" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 4 }}>
          <Typography variant="h4" fontWeight={600}>Welcome, Technician!</Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button onClick={() => setProfileOpen(true)} variant="outlined">👤 View Profile</Button>
            <Button onClick={() => { logoutUser(); navigate("/auth"); }} startIcon={<LogoutIcon />} variant="outlined">Logout</Button>
          </Box>
        </Box>

        {/* ✅ Summary Glow Cards */}
        <Box sx={{ display: "flex", gap: 3, flexWrap: "wrap", mb: 4 }}>
          <Paper sx={{ p: 3, flex: 1, borderRadius: 3, background: "#1e1e2f", ...glowAssigned, ...cardHover }}>
            <Typography variant="body2" sx={{ color: "#e0e0e0", fontWeight: 600 }}>
              👨‍🔧 Total Assigned
            </Typography>
            <Typography variant="h5" sx={{ color: "#ffffff", fontWeight: 700 }}>
              {assignedRequests.length}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, flex: 1, borderRadius: 3, background: "#1e1e2f", ...glowAccepted, ...cardHover }}>
            <Typography variant="body2" sx={{ color: "#e0e0e0", fontWeight: 600 }}>
              ⏳ Accepted
            </Typography>
            <Typography variant="h5" sx={{ color: "#ffffff", fontWeight: 700 }}>
              {accepted.length}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, flex: 1, borderRadius: 3, background: "#1e1e2f", ...glowDeclined, ...cardHover }}>
            <Typography variant="body2" sx={{ color: "#e0e0e0", fontWeight: 600 }}>
              ❌ Declined
            </Typography>
            <Typography variant="h5" sx={{ color: "#ffffff", fontWeight: 700 }}>
              {declined.length}
            </Typography>
          </Paper>

          <Paper sx={{ p: 3, flex: 1, borderRadius: 3, background: "#1e1e2f", ...glowCompleted, ...cardHover }}>
            <Typography variant="body2" sx={{ color: "#e0e0e0", fontWeight: 600 }}>
              ✔️ Completed
            </Typography>
            <Typography variant="h5" sx={{ color: "#ffffff", fontWeight: 700 }}>
              {completed.length}
            </Typography>
          </Paper>
        </Box>

        {loading ? (
          <Box textAlign="center" py={5}><CircularProgress sx={{ color: "#fff" }} /></Box>
        ) : (
          <>
            <Paper sx={glass}>
              <Typography variant="h6" fontWeight={600}>Assigned Requests</Typography>
              <List>{assignedRequests.length ? assignedRequests.map(r => renderRequest(r, true)) : <Typography>No assigned requests.</Typography>}</List>
            </Paper>
            <Paper sx={glass}>
              <Typography variant="h6" fontWeight={600}>Available Requests</Typography>
              <List>{availableRequests.length ? availableRequests.map(r => renderRequest(r, false)) : <Typography>No available requests.</Typography>}</List>
            </Paper>
          </>
        )}
      </Box>

      {/* Modals */}
      <Dialog open={declineModal.open} onClose={() => setDeclineModal({ open: false, requestId: null })}>
        <DialogTitle>Decline Request</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Reason for declining"
            fullWidth
            multiline
            minRows={3}
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeclineModal({ open: false, requestId: null })}>Cancel</Button>
          <Button onClick={confirmDecline} variant="contained" color="error">Confirm Decline</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="sm" fullWidth
        PaperProps={{
          sx: {
            backgroundColor: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "16px",
            color: "#fff", px: 3, py: 2,
          },
        }}
      >
        <DialogTitle sx={{ color: "#fff", fontWeight: 600 }}>
          Your Profile
          <IconButton onClick={() => setProfileOpen(false)} sx={{ position: "absolute", right: 8, top: 8, color: "#ccc" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <Typography><b>Username:</b> {user?.username}</Typography>
          <Typography><b>Email:</b> {user?.email || "N/A"}</Typography>
          <Typography><b>Contact:</b> {user?.contact_number || "N/A"}</Typography>
          <Typography><b>Role:</b> {user?.role}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setProfileOpen(false)} sx={{ color: "#fff" }}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
