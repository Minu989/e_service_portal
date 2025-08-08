// src/components/EditLocationModal.jsx
import React, { useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, IconButton
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocationPicker from './LocationPicker';
import axiosInstance from '@/api/axiosInstance';

export default function EditLocationModal({ open, onClose, request, onSaved }) {
  const [location, setLocation] = useState({
    lat: request?.latitude || 28.6139,
    lng: request?.longitude || 77.2090,
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!request?.id) return;
    setSaving(true);
    try {
      await axiosInstance.patch(`/api/service-requests/${request.id}/`, {
        latitude: location.lat,
        longitude: location.lng,
      });
      if (onSaved) onSaved({ lat: location.lat, lng: location.lng });
      onClose();
    } catch (err) {
      alert('Failed to update location');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 700 }}>
        Edit Location
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 16, top: 16 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Typography gutterBottom>Select your exact location on the map:</Typography>
        <LocationPicker lat={location.lat} lng={location.lng} onChange={setLocation} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={saving}>
          {saving ? 'Saving...' : 'Save Location'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
