
import { useState } from "react";
import axios from "axios";
import "./AuthLuxury.css";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL || "https://ivory-crest-backend.onrender.com/api";

export default function Auth() {
  const nav = useNavigate();

  const [mode, setMode] = useState("login");
  const [toast, setToast] = useState("");
  const [toastType, setToastType] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function showToast(message, type) {
    setToast(message);
    setToastType(type);

    setTimeout(() => {
      setToast("");
    }, 3000);
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function validatePassword(password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[@$!%*?&])[A-Za-z0-9@$!%*?&]{8,}$/;
    return regex.test(password);
  }

  function resetForm() {
    setForm({ name: "", email: "", password: "" });
  }

  // LOGIN AND SIGNUP
  async function handleSubmit(e) {
    e.preventDefault();

    if (mode === "signup" && !validatePassword(form.password)) {
      showToast(
        "Password needs 8+ characters, uppercase, lowercase, number and special character",
        "warning"
      );
      return;
    }

    try {
      setLoading(true);

      const endpoint =
        mode === "login" ? "/auth/login" : "/auth/signup";

      const res = await axios.post(`${API}${endpoint}`, form);

      if (mode === "login") {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("name", res.data.name);
        localStorage.setItem("email", res.data.email);

        resetForm();

        if (res.data.role === "admin") {
          showToast("Welcome Admin 👑", "success");
          setTimeout(() => nav("/admin"), 1500);
        } else if (res.data.role === "reception") {
          showToast("Welcome Receptionist 🛎️", "success");
          setTimeout(() => nav("/reception"), 1500);
        } else {
          showToast("Login successful", "success");
          setTimeout(() => nav("/"), 1500);
        }
      } else {
        showToast("Account created successfully!", "success");
        resetForm();
        setTimeout(() => setMode("login"), 1500);
      }
    } catch (err) {
      showToast(err.response?.data?.msg || "Something went wrong", "error");
    } finally {
      setLoading(false);
    }
  }

  // SEND OTP
  async function handleForgotPassword(e) {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(`${API}/auth/forgot-password`, {
        email: form.email,
      });

      showToast(res.data.msg || "Please check your email", "success");
      setMode("verify");
    } catch (err) {
      showToast(err.response?.data?.msg || "Unable to send OTP", "error");
    } finally {
      setLoading(false);
    }
  }

  // VERIFY OTP
  async function handleVerifyOTP(e) {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(`${API}/auth/verify-otp`, {
        email: form.email,
        otp: otp,
      });

      setResetToken(res.data.resetToken);
      showToast("OTP verified successfully!", "success");
      setMode("reset");
    } catch (err) {
      showToast(err.response?.data?.msg || "Invalid or expired OTP", "error");
    } finally {
      setLoading(false);
    }
  }

  // RESET PASSWORD
  async function handleResetPassword(e) {
    e.preventDefault();

    if (!validatePassword(newPassword)) {
      showToast(
        "Use 8+ characters with uppercase, lowercase, number and special character",
        "warning"
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match", "warning");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(`${API}/auth/reset-password`, {
        resetToken,
        newPassword,
        confirmPassword,
      });

      showToast(res.data.msg || "Password reset successfully!", "success");

      setOtp("");
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
      resetForm();

      setTimeout(() => setMode("login"), 1800);
    } catch (err) {
      showToast(err.response?.data?.msg || "Password reset failed", "error");
    } finally {
      setLoading(false);
    }
  }

  function goBack() {
    setMode("login");
    setOtp("");
    setResetToken("");
    setNewPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="luxury-container">
      {toast && <div className={`toast toast-${toastType}`}>{toast}</div>}

      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="orb orb3" />

      <div className="luxury-card">
        <h1 className="brand">Ivory Crest</h1>

        <h2>
          {mode === "login" && "Welcome Back"}
          {mode === "signup" && "Create Account"}
          {mode === "forgot" && "Forgot Password?"}
          {mode === "verify" && "Verify OTP"}
          {mode === "reset" && "Reset Password"}
        </h2>

        {/* LOGIN AND SIGNUP */}
        {(mode === "login" || mode === "signup") && (
          <form onSubmit={handleSubmit}>
            {mode === "signup" && (
              <input
                type="text"
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />

            {mode === "login" && (
              <p
                className="forgot-link"
                onClick={() => setMode("forgot")}
              >
                Forgot Password?
              </p>
            )}

            <button type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Login"
                : "Sign Up"}
            </button>
          </form>
        )}

        {/* FORGOT PASSWORD */}
        {mode === "forgot" && (
          <form onSubmit={handleForgotPassword}>
            <p className="auth-info">
              Enter your registered email address. We will send you an OTP.
            </p>

            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* VERIFY OTP */}
        {mode === "verify" && (
          <form onSubmit={handleVerifyOTP}>
            <p className="auth-info">
              Enter the 6-digit OTP sent to your registered email.
            </p>

            <input
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              maxLength={6}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
          </form>
        )}

        {/* RESET PASSWORD */}
        {mode === "reset" && (
          <form onSubmit={handleResetPassword}>
            <input
              type="password"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />

            <input
              type="password"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Reset Password"}
            </button>
          </form>
        )}

        {/* LOGIN / SIGNUP SWITCH */}
        {(mode === "login" || mode === "signup") && (
          <p className="switch">
            {mode === "login" ? "New to Ivory Crest?" : "Already a member?"}

            <span
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                resetForm();
              }}
            >
              {mode === "login" ? " Create Account" : " Login"}
            </span>
          </p>
        )}

        {/* BACK BUTTON */}
        {mode !== "login" && (
          <p className="back" onClick={goBack}>
            ← Back to Login
          </p>
        )}

        {mode === "login" && (
          <p className="back" onClick={() => nav("/")}>
            back to home
          </p>
        )}
      </div>
    </div>
  );
}
