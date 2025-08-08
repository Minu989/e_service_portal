// src/pages/Login.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";

import {
  Box, TextField, Typography, Button,
  InputAdornment, CircularProgress, Paper,
  Snackbar, Alert
} from "@mui/material";

import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";

import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";

import { loginUser } from "@/services/authService";

// ✅ Validation schema
const schema = yup.object().shape({
  username: yup.string().required("Username is required"),
  password: yup.string().required("Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const [vantaEffect, setVantaEffect] = useState(null);
  const vantaRef = useRef(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
  });

  // Background
  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(NET({
        el: vantaRef.current,
        THREE,
        color: 0xffffff,
        backgroundColor: 0x202336,
        points: 10.0,
        maxDistance: 20.0,
        spacing: 16.0,
        mouseControls: true,
        touchControls: true,
      }));
    }
    return () => vantaEffect && vantaEffect.destroy();
  }, [vantaEffect]);

  const onSubmit = async ({ username, password }) => {
    try {
      setLoading(true);

      const decoded = await loginUser(username, password);
      if (!decoded?.role) {
        setSnackbar({ open: true, message: "Login failed: no role in token.", severity: "error" });
        return;
      }

      const userRole = String(decoded.role).toLowerCase();
      // Debug only (optional):
      // console.log("Decoded payload:", decoded);

      navigate(`/${userRole}-dashboard`, { replace: true });
    } catch (err) {
      console.error("Login failed:", err);
      setSnackbar({ open: true, message: "Login failed. Check credentials.", severity: "error" });
    } finally {
      setLoading(false);
    }
  };

  const inputStyles = {
    input: { color: "#fff", background: "rgba(255,255,255,0.05)" },
    label: { color: "#aaa" },
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      "& fieldset": { borderColor: "rgba(255,255,255,0.15)" },
      "&:hover fieldset": { borderColor: "#ccc" },
      "&.Mui-focused fieldset": {
        borderColor: "#a78bfa",
        boxShadow: "0 0 0 2px rgba(167, 139, 250, 0.4)",
      },
    },
  };

  return (
    <Box
      ref={vantaRef}
      sx={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        background: "radial-gradient(circle at top left, #1f2235, #2c2f4a)",
      }}
    >
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 80 }}>
        <Paper
          elevation={0}
          sx={{
            width: { xs: "90vw", sm: 480 },
            p: 5,
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.05)",
            backdropFilter: "blur(24px)",
            border: "1px solid rgba(255,255,255,0.05)",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.4)",
            color: "#fff",
          }}
        >
          <Box textAlign="center" mb={3}>
            <Typography variant="h4" fontWeight={700}>Hello 👋, welcome back!</Typography>
            <Typography variant="body1" sx={{ color: "#bbb", fontSize: "1rem" }}>
              <TypeAnimation sequence={["Let's fix something today...", 2000, "Ready when you are.", 2000]} speed={60} repeat={Infinity} />
            </Typography>
          </Box>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              fullWidth label="Username" margin="normal"
              {...register("username")}
              error={!!errors.username}
              helperText={errors.username?.message}
              InputProps={{ startAdornment: (<InputAdornment position="start"><EmailIcon sx={{ color: "#aaa" }} /></InputAdornment>) }}
              sx={inputStyles}
            />

            <TextField
              fullWidth label="Password" type="password" margin="normal"
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{ startAdornment: (<InputAdornment position="start"><LockIcon sx={{ color: "#aaa" }} /></InputAdornment>) }}
              sx={inputStyles}
            />

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                fullWidth type="submit" variant="contained" disabled={loading}
                sx={{
                  mt: 4, py: 1.3, fontWeight: 600, fontSize: "1rem", borderRadius: 2,
                  background: "linear-gradient(to right, #6c63ff, #f78fb3)",
                  boxShadow: "0 8px 20px rgba(127, 90, 240, 0.3)",
                }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : "LOGIN"}
              </Button>
            </motion.div>
          </form>

          <Box mt={3} display="flex" justifyContent="space-between" fontSize={13}>
            <Link to="/forgot-password" style={{ color: "#aaa", textDecoration: "underline" }}>Forgot password?</Link>
            <span>
              Don’t have an account?{" "}
              <Link to="/register" style={{ color: "#b983ff", fontWeight: 500 }}>Register</Link>
            </span>
          </Box>
        </Paper>
      </motion.div>

      <Snackbar
        open={snackbar.open} autoHideDuration={3000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert severity={snackbar.severity} sx={{ width: "100%" }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
