// src/pages/CreateServiceRequest.jsx
import React, { useState, useRef, useEffect } from 'react';
import {
  Box, TextField, Button, Typography, Paper, Snackbar, Alert,
  Container, Grid, IconButton, Stack, MenuItem
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import NET from 'vanta/dist/vanta.net.min';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import MyLocationIcon from '@mui/icons-material/MyLocation';

import axiosInstance from '@/api/axiosInstance';
import LocationPicker from '@/components/LocationPicker';

const REQUESTS_URL = '/api/service-requests/';
const SERVICE_CATEGORIES = ['Electrical', 'Plumbing', 'AC Repair', 'Carpentry', 'Appliance Repair'];

const inputStyles = {
  '& .MuiInputBase-root': {
    color: '#eee',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 2,
  },
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'rgba(255,255,255,0.2)',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#aaa',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#f471f5',
    borderWidth: 2,
  },
  '& .MuiInputLabel-root': {
    color: '#ccc',
    fontSize: '0.95rem',
  },
};

const glassmorphismStyle = {
  p: 5,
  backgroundColor: 'rgba(255,255,255,0.05)',
  backdropFilter: 'blur(24px)',
  borderRadius: '24px',
  border: '1px solid rgba(255,255,255,0.08)',
  color: '#fff',
  boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
};

export default function CreateServiceRequest() {
  const navigate = useNavigate();
  const vantaRef = useRef(null);
  const [vantaEffect, setVantaEffect] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    service_category: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    pincode: '',
    latitude: null,
    longitude: null,
  });

  const [slots, setSlots] = useState([{ date: '', time: '' }]);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const addSlot = () => setSlots(prev => [...prev, { date: '', time: '' }]);
  const updateSlot = (i, field, val) => {
    const updated = [...slots];
    updated[i][field] = val;
    setSlots(updated);
  };
  const removeSlot = (i) => setSlots(prev => prev.filter((_, idx) => idx !== i));

  const handleMapChange = ({ lat, lng }) => {
    setFormData(prev => ({
      ...prev,
      latitude: parseFloat(lat.toFixed(6)),
      longitude: parseFloat(lng.toFixed(6))
    }));
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setSnackbar({ open: true, message: "Geolocation not supported", severity: "error" });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        handleMapChange({ lat: latitude, lng: longitude });
        setSnackbar({ open: true, message: "Location set from device", severity: "success" });
      },
      () => {
        setSnackbar({ open: true, message: "Failed to fetch location", severity: "error" });
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    const available_slots = slots.filter(s => s.date && s.time).map(s => `${s.date} ${s.time}`);

    if (!formData.title || !formData.description || !formData.service_category || !formData.address_line1 || !formData.city || !formData.state || !formData.pincode || !available_slots.length) {
      return setSnackbar({ open: true, message: "Please complete all required fields", severity: "error" });
    }

    setSubmitting(true);
    try {
      await axiosInstance.post(REQUESTS_URL, {
        ...formData,
        available_slots
      });
      setSnackbar({ open: true, message: 'Request submitted!', severity: 'success' });
      setTimeout(() => navigate('/customer-dashboard'), 1200);
    } catch (err) {
      const msg = err?.response?.data?.error || 'Something went wrong.';
      setSnackbar({ open: true, message: msg, severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(NET({
        el: vantaRef.current,
        THREE,
        backgroundColor: 0x0b0b1e,
        color: 0xffffff,
        mouseControls: true,
        touchControls: true,
      }));
    }
    return () => vantaEffect?.destroy();
  }, [vantaEffect]);

  return (
    <Box ref={vantaRef} sx={{ minHeight: '100vh', backgroundColor: '#0b0b1e', py: 6, px: 2, overflowY: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container maxWidth="md">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <Paper sx={glassmorphismStyle}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
              <IconButton onClick={() => navigate('/customer-dashboard')} sx={{ color: '#fff', mr: 1 }}>
                <ArrowBackIcon />
              </IconButton>
              <Typography variant="h4" fontWeight={700}>Create Service Request</Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid item xs={6}><TextField name="title" label="Title" value={formData.title} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={6}>
                  <TextField select label="Service Category" name="service_category" value={formData.service_category} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }}>
                    {SERVICE_CATEGORIES.map((cat, i) => <MenuItem key={i} value={cat}>{cat}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid item xs={12}><TextField name="description" label="Description of the Issue" multiline rows={4} value={formData.description} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>

                {/* Address */}
                <Grid item xs={12}><TextField name="address_line1" label="Address Line 1" value={formData.address_line1} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={12}><TextField name="address_line2" label="Address Line 2" value={formData.address_line2} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={4}><TextField name="city" label="City" value={formData.city} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={4}><TextField name="state" label="State" value={formData.state} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>
                <Grid item xs={4}><TextField name="pincode" label="Pincode" value={formData.pincode} onChange={handleChange} fullWidth sx={inputStyles} InputLabelProps={{ shrink: true }} /></Grid>

                {/* GPS + Map */}
                <Grid item xs={12}>
                  <Stack direction="row" spacing={2} alignItems="center" mb={1}>
                    <Typography fontWeight={600}>Pin Exact Location (Optional)</Typography>
                    <Button onClick={useMyLocation} size="small" startIcon={<MyLocationIcon />} variant="outlined" sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.3)" }}>
                      Use My Location
                    </Button>
                  </Stack>
                  <LocationPicker
                    lat={formData.latitude}
                    lng={formData.longitude}
                    onChange={handleMapChange}
                  />
                </Grid>

                {/* Slots */}
                <Grid item xs={12}><Typography variant="h6" fontWeight={600}>Time Slots (choose date + time)</Typography></Grid>
                <Grid item xs={12}>
                  <Stack spacing={1}>
                    {slots.map((slot, idx) => (
                      <Stack key={idx} direction="row" spacing={1} alignItems="center">
                        <TextField type="date" value={slot.date} onChange={(e) => updateSlot(idx, 'date', e.target.value)} required sx={{ ...inputStyles, minWidth: 150 }} InputLabelProps={{ shrink: true }} />
                        <TextField type="time" value={slot.time} onChange={(e) => updateSlot(idx, 'time', e.target.value)} required sx={{ ...inputStyles, minWidth: 120 }} InputLabelProps={{ shrink: true }} />
                        <IconButton onClick={() => removeSlot(idx)} sx={{ color: 'rgba(255,255,255,0.8)' }} disabled={slots.length === 1}><DeleteOutlineIcon /></IconButton>
                      </Stack>
                    ))}
                    <Button type="button" onClick={addSlot} startIcon={<AddIcon />} sx={{ mt: 1, border: '1px dashed rgba(255,255,255,0.4)', color: '#fff', '&:hover': { borderColor: '#fa71cd', backgroundColor: 'rgba(250,113,205,0.05)' } }}>+ Add Slot</Button>
                  </Stack>
                </Grid>

                <Grid item xs={12}>
                  <Button type="submit" variant="contained" fullWidth size="large" endIcon={<SendIcon />} disabled={submitting}
                    sx={{
                      mt: 2, py: 1.3, fontWeight: 'bold', fontSize: '1.05rem', borderRadius: '12px', color: '#fff',
                      background: 'linear-gradient(90deg, #c471f5, #fa71cd)', boxShadow: '0 6px 20px rgba(250,113,205,0.25)',
                      '&:hover': { transform: 'scale(1.03)', boxShadow: '0 8px 24px rgba(250,113,205,0.35)' }
                    }}>
                    {submitting ? 'Submitting...' : 'Submit Request'}
                  </Button>
                </Grid>
              </Grid>
            </form>
          </Paper>
        </motion.div>
      </Container>

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} sx={{ width: '100%', borderRadius: 2 }}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
