import { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { API_ENDPOINTS } from "../../config/api";
import AuthLayout from "../Common/AuthLayout";
import { Alert, SubmitButton, TextField } from "../Common/ui";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  // Send people back to the page that asked them to sign in (e.g. the dashboard).
  const redirectTo = location.state?.from || "/";

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const response = await axios.post(API_ENDPOINTS.AUTH_LOGIN, {
        email: formData.email,
        password: formData.password,
      });

      setSuccessMsg("Signed in. Taking you back…");

      let userData = null;
      if (response.data.user) {
        userData = response.data.user;
      } else if (response.data.email) {
        userData = { email: response.data.email };
      }

      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      if (userData) {
        localStorage.setItem("user", JSON.stringify(userData));
      }

      const token = localStorage.getItem("token") || response.data.token || "logged_in";
      login(token, userData);

      setTimeout(() => navigate(redirectTo, { replace: true }), 900);
    } catch (error) {
      console.error(error);
      if (!error.response) {
        setErrorMsg("Couldn't reach the sign-in service. Check your connection and try again.");
      } else if (error.response.status === 401) {
        setErrorMsg("That email and password don't match an account.");
      } else {
        setErrorMsg(error.response?.data?.message || "Sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see your dashboard and scan history."
      navProps={{ showLogin: false }}
      footer={
        <>
          New to Cyber Guards?{" "}
          <Link
            to="/register"
            state={location.state}
            className="text-brand-300 font-semibold hover:text-brand-200 underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <TextField
          id="login-email"
          name="email"
          type="email"
          label="Email"
          icon={Mail}
          placeholder="you@company.com"
          autoComplete="email"
          value={formData.email}
          onChange={handleChange}
          required
        />

        <TextField
          id="login-password"
          name="password"
          type="password"
          label="Password"
          icon={Lock}
          placeholder="Your password"
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        {errorMsg && <Alert title="Couldn't sign you in">{errorMsg}</Alert>}
        {successMsg && <Alert tone="safe">{successMsg}</Alert>}

        <SubmitButton loading={loading} loadingText="Signing in…" className="w-full">
          Sign in
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
