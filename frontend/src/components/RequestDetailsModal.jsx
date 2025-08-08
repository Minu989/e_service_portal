import React from "react";
import {
  Dialog, DialogTitle, DialogContent, IconButton, Typography,
  Stack, Button, Divider, Box
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import RoomIcon from "@mui/icons-material/Room";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PhoneIcon from "@mui/icons-material/Phone";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Leaflet default marker fix
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.3/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const label = (text) => (
  <Typography component="span" fontWeight={600} mr={1}>
    {text}:
  </Typography>
);

export default function RequestDetailsModal({ open, onClose, request, onEditLocation, onCancel }) {
  if (!request) return null;

  const {
    title, description, service_category, status,
    customer_address, available_slots, chosen_slot,
    technician_name, technician_contact_number,
    latitude, longitude
  } = request;

  const handleViewLocation = () => {
    if (latitude && longitude) {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, "_blank");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth
      PaperProps={{
        sx: {
          backgroundColor: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.15)",
          color: "#fff",
          borderRadius: "16px",
        }
      }}
    >
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6" component="div" fontWeight={700}>Service Request Details</Typography>

        <IconButton onClick={onClose} sx={{ color: "#fff" }}><CloseIcon /></IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={1.5}>
          <Typography>{label("Title")}{title}</Typography>
          <Typography>{label("Description")}{description}</Typography>
          <Typography>{label("Category")}{service_category}  {label("Status")} {status}</Typography>

          <Typography>
            <RoomIcon sx={{ fontSize: 18, verticalAlign: "middle", mr: 1 }} />
            {label("Address")} {customer_address || "N/A"}
          </Typography>

          {/* 📌 Map Preview */}
          {latitude && longitude && (
            <Box sx={{ borderRadius: 2, overflow: "hidden", mt: 1 }}>
              <MapContainer
                center={[latitude, longitude]}
                zoom={16}
                scrollWheelZoom={false}
                style={{ height: "300px", width: "100%" }}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[latitude, longitude]} icon={markerIcon}>
                  <Popup>Your pinned location</Popup>
                </Marker>
              </MapContainer>
            </Box>
          )}

          {latitude && longitude && (
            <Button
              size="small"
              onClick={handleViewLocation}
              sx={{
                mt: 1,
                px: 2,
                borderRadius: 2,
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#fff",
                textTransform: "none",
                "&:hover": {
                  backgroundColor: "rgba(255,255,255,0.1)",
                  borderColor: "#fff"
                }
              }}
            >
              🔍 View Location
            </Button>
          )}

          {/* ⏱️ Available Slots */}
          <Box>
            <Typography fontWeight={600} sx={{ mt: 2, display: 'flex', alignItems: 'center' }}>
              <AccessTimeIcon sx={{ fontSize: 18, mr: 1 }} />
              Available Slots:
            </Typography>
            {available_slots?.length ? (
              <ul style={{ margin: "6px 0 0 18px", paddingLeft: 0 }}>
                {available_slots.map((slot, i) => (
                  <li key={i}>{slot}</li>
                ))}
              </ul>
            ) : (
              <Typography sx={{ ml: 2 }}>N/A</Typography>
            )}
          </Box>

          {chosen_slot && (
            <Typography sx={{ mt: 1 }}>
              {label("Chosen Slot")} {chosen_slot}
            </Typography>
          )}

          {technician_name && (
            <Typography sx={{ mt: 1 }}>
              <b>Technician:</b> {technician_name}
              {technician_contact_number && (
                <>
                  <PhoneIcon sx={{ fontSize: 18, verticalAlign: "middle", ml: 1, mr: 0.5, color: "#f471f5" }} />
                  {technician_contact_number}
                </>
              )}
            </Typography>
          )}
        </Stack>

        {/* --- Actions --- */}
        <Stack direction="row" spacing={2} justifyContent="center" mt={4}>
          <Button
            variant="outlined"
            onClick={onEditLocation}
            sx={{
              borderRadius: 2,
              px: 3,
              color: "#fff",
              borderColor: "#f471f5",
              "&:hover": {
                backgroundColor: "rgba(244,113,245,0.1)",
                borderColor: "#f471f5"
              }
            }}
          >
            Edit Location
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={onCancel}
            sx={{
              borderRadius: 2,
              px: 3,
              "&:hover": {
                backgroundColor: "rgba(255,0,0,0.1)",
              }
            }}
          >
            Cancel Request
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
