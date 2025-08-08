import React, { useEffect, useState } from "react";
import {
  Dialog, DialogTitle, DialogContent, Typography, Divider, IconButton
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axiosInstance from "@/api/axiosInstance";

const ProfileModal = ({ open, onClose }) => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (open) {
      axiosInstance.get("api/my-profile/")
        .then(res => setProfile(res.data))
        .catch(err => {
          console.error("Failed to load profile", err);
          setProfile(null);
        });
    }
  }, [open]);

  const formatAddress = () => {
    if (!profile) return "N/A";
    const { address_line1, address_line2, city, state, pincode } = profile;
    const parts = [address_line1, address_line2, city, state, pincode].filter(Boolean);
    return parts.length ? parts.join(", ") : "N/A";
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography fontWeight={600}>My Profile</Typography>
        <IconButton onClick={onClose}><CloseIcon /></IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent>
        {profile ? (
          <>
            <Typography><b>Username:</b> {profile.username}</Typography>
            <Typography><b>Name:</b> {profile.first_name || "N/A"} {profile.last_name || ""}</Typography>
            <Typography><b>Email:</b> {profile.email || "N/A"}</Typography>
            <Typography><b>Contact:</b> {profile.contact_number || "N/A"}</Typography>
            <Typography><b>Role:</b> {profile.role}</Typography>
            <Typography><b>Address:</b> {formatAddress()}</Typography>
            {profile.role === "technician" && (
              <>
                <Typography><b>Skills:</b> {profile.skills || "N/A"}</Typography>
                <Typography><b>Experience:</b> {profile.experience || "N/A"}</Typography>
              </>
            )}
          </>
        ) : (
          <Typography>Loading...</Typography>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProfileModal;
