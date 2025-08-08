import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "@/utils/auth";

const LoginForm = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.username || !formData.password) {
      setError("Username and Password are required.");
      return;
    }

    try {
      const user = await loginUser(formData.username, formData.password);
      const role = user.role?.toLowerCase();

      if (role === "customer") navigate("/customer-dashboard");
      else if (role === "technician") navigate("/technician-dashboard");
      else if (role === "admin") navigate("/admin-dashboard");
      else throw new Error("Unknown role");

    } catch (err) {
      console.error(err);
      setError("Login failed. Check credentials.");
    }
  };

  return (
    <form onSubmit={handleLogin}>
      <h3>Login Here</h3>
      <div>
        <label>Username</label>
        <input type="text" name="username" value={formData.username} onChange={handleChange} />
      </div>
      <div>
        <label>Password</label>
        <input type="password" name="password" value={formData.password} onChange={handleChange} />
      </div>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <button type="submit">Login</button>
    </form>
  );
};

export default LoginForm;
