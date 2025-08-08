import React, { useEffect, useRef, useState } from "react";
import {
  Box, Button, MenuItem, Paper, Select, Snackbar, TextField,
  Typography, Alert, InputLabel, FormControl
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerUser } from "@/services/authService"; // Ensure this POSTs to /auth/register/
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import * as THREE from "three";
import NET from "vanta/dist/vanta.net.min";

// ✅ Validation: backend-compatible fields only
const schema = yup.object().shape({
  username: yup.string().required("Username is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup.string().required("Password is required"),
  re_password: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Confirm your password"),
  contact_number: yup.string().required("Contact number is required"),
  role: yup.string().oneOf(["customer", "technician"]).required("Select a role"),
  skills: yup.string().when("role", {
    is: "technician",
    then: (schema) => schema.required("Skills are required for technicians"),
    otherwise: (schema) => schema.optional(),
  }),
  experience: yup.string().when("role", {
    is: "technician",
    then: (schema) => schema.required("Experience is required for technicians"),
    otherwise: (schema) => schema.optional(),
  }),
});

export default function Signup() {
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      re_password: "",
      contact_number: "",
      role: "customer", // ✅ sensible default
      skills: "",
      experience: "",
    },
  });

  const role = watch("role");
  const [vantaEffect, setVantaEffect] = useState(null);
  const vantaRef = useRef(null);
  const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "info",
  });

  // Vanta background
  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(
        NET({
          el: vantaRef.current,
          THREE,
          color: 0xffffff,
          backgroundColor: 0x0f0f1f,
          points: 12.0,
          maxDistance: 22.0,
          spacing: 17.0,
          mouseControls: true,
          touchControls: true,
        })
      );
    }
    return () => vantaEffect && vantaEffect.destroy();
  }, [vantaEffect]);

  const onSubmit = async (data) => {
    // ✅ backend-compatible payload
    const payload = {
      username: data.username,
      email: data.email,
      password: data.password,
      re_password: data.re_password,  // ✅ REQUIRED for Djoser
      role: data.role,
      contact_number: data.contact_number,
      first_name: "",
      last_name: "",
      skills: data.skills || "",
      experience: data.experience || "",
      address_line1: "",
      address_line2: "",
      city: "",
      state: "",
      pincode: "",
      latitude: null,
      longitude: null,
    };


    try {
      await registerUser(payload); // should call POST /auth/register/
      setSnackbar({
        open: true,
        message: `Successfully registered as ${payload.role}! Please login.`,
        severity: "success",
      });
      reset();
      setTimeout(() => {
        navigate("/login"); // ✅ go to login to obtain JWT
      }, 900);
    } catch (error) {
      console.error("❌ Registration failed:", error);
      const apiMsg =
        error?.response?.data?.username?.[0] ||
        error?.response?.data?.email?.[0] ||
        error?.response?.data?.detail ||
        "Registration failed. Please try again.";
      setSnackbar({
        open: true,
        message: apiMsg,
        severity: "error",
      });
    }
  };

  const muiTextFieldStyle = {
    input: { color: "#fff" },
    label: { color: "#ccc" },
    "& .MuiOutlinedInput-root": {
      borderRadius: "10px",
      "& fieldset": { borderColor: "#555" },
      "&:hover fieldset": { borderColor: "#aaa" },
      "&.Mui-focused fieldset": { borderColor: "#a78bfa" },
    },
    mb: 2,
  };

  return (
    <Box
      ref={vantaRef}
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
        background: "#0f0f1f",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 5,
            width: { xs: "100%", sm: 480 },
            borderRadius: 4,
            background: "rgba(255,255,255,0.04)",
            backdropFilter: "blur(10px)",
            color: "#fff",
          }}
        >
          <Typography variant="h4" textAlign="center" fontWeight="bold" gutterBottom>
            Create Account
          </Typography>
          <Typography textAlign="center" mb={4} sx={{ color: "#bbb" }}>
            <TypeAnimation
              sequence={["Join us today!", 1800, "Register your role...", 1800]}
              speed={60}
              repeat={Infinity}
            />
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              fullWidth
              label="Username"
              {...register("username")}
              error={!!errors.username}
              helperText={errors.username?.message}
              sx={muiTextFieldStyle}
            />

            <TextField
              fullWidth
              label="Email"
              {...register("email")}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={muiTextFieldStyle}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              sx={muiTextFieldStyle}
            />

            <TextField
              fullWidth
              label="Confirm Password"
              type="password"
              {...register("re_password")}
              error={!!errors.re_password}
              helperText={errors.re_password?.message}
              sx={muiTextFieldStyle}
            />

            <TextField
              fullWidth
              label="Contact Number"
              {...register("contact_number")}
              error={!!errors.contact_number}
              helperText={errors.contact_number?.message}
              sx={muiTextFieldStyle}
            />

            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel sx={{ color: "#ccc" }}>Role</InputLabel>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    label="Role"
                    sx={muiTextFieldStyle}
                    value={field.value || "customer"} // default
                  >
                    <MenuItem value="customer">Customer</MenuItem>
                    <MenuItem value="technician">Technician</MenuItem>
                  </Select>
                )}
              />
            </FormControl>
            {errors.role && (
              <Typography color="error" variant="body2" mb={2}>
                {errors.role.message}
              </Typography>
            )}

            {role === "technician" && (
              <>
                <TextField
                  fullWidth
                  label="Skills"
                  placeholder="e.g. AC repair, plumbing"
                  {...register("skills")}
                  error={!!errors.skills}
                  helperText={errors.skills?.message}
                  sx={muiTextFieldStyle}
                />
                <TextField
                  fullWidth
                  label="Experience"
                  placeholder="e.g. 3 years"
                  {...register("experience")}
                  error={!!errors.experience}
                  helperText={errors.experience?.message}
                  sx={muiTextFieldStyle}
                />
              </>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={isSubmitting}
              sx={{
                mt: 3,
                py: 1.4,
                fontWeight: 600,
                fontSize: "1rem",
                borderRadius: 2,
                background: "linear-gradient(to right, #6c63ff, #f78fb3)",
                color: "#fff",
              }}
            >
              {isSubmitting ? "Creating..." : "Create Account"}
            </Button>
          </form>
        </Paper>
      </motion.div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
