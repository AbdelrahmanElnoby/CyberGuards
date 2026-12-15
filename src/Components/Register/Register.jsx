import { useState } from "react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { User, Mail, Lock, LockKeyhole } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { API_ENDPOINTS } from "../../config/api";
import AuthLayout from "../Common/AuthLayout";
import { Alert, SubmitButton, TextField } from "../Common/ui";

export default function Register() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const redirectTo = location.state?.from || "/";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Only complain about the confirmation once the user has started typing it.
  const mismatch =
    formData.confirmPassword.length > 0 && formData.password !== formData.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg("The two passwords don't match.");
      return;
    }

    setLoading(true);

    try {
      const registerResponse = await axios.post(API_ENDPOINTS.AUTH_REGISTER, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      setSuccessMsg("Account created. Signing you in…");

      const userData = {
        id: registerResponse.data.id || registerResponse.data.user?.id,
        email: registerResponse.data.email || registerResponse.data.user?.email || formData.email,
        username:
          registerResponse.data.username || registerResponse.data.user?.username || formData.username,
      };

      if (registerResponse.data.token) {
        localStorage.setItem("token", registerResponse.data.token);
      } else {
        localStorage.setItem("token", "logged_in");
      }

      localStorage.setItem("user", JSON.stringify(userData));

      const token = localStorage.getItem("token");
      login(token, userData);

      setTimeout(() => navigate(redirectTo, { replace: true }), 900);
    } catch (error) {
      console.error("Registration Error:", error);

      const apiError =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.response?.data?.errors?.[0]?.msg ||
        error.response?.data?.errors?.[0];

      if (!error.response) {
        setErrorMsg("Couldn't reach the sign-up service. Check your connection and try again.");
      } else if (error.response.status === 409) {
        setErrorMsg("An account with this email or username already exists. Try signing in.");
      } else if (error.response.status === 400 || error.response.status === 422) {
        setErrorMsg(apiError ? String(apiError) : "Some details look invalid. Check the form and try again.");
      } else if (error.response.status >= 500) {
        setErrorMsg("The server ran into a problem. Please try again in a moment.");
      } else {
        setErrorMsg(apiError ? String(apiError) : "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes less than a minute."
      navProps={{ showRegister: false }}
      footer={
        <>
          Already have an account?{" "}
          <Link
            to="/login"
            state={location.state}
            className="text-brand-300 font-semibold hover:text-brand-200 underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          id="register-username"
          name="username"
          label="Username"
          icon={User}
          placeholder="e.g. alex.cyber"
          autoComplete="username"
          value={formData.username}
          onChange={handleChange}
          required
        />

        <TextField
          id="register-email"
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
          id="register-password"
          name="password"
          type="password"
          label="Password"
          hint="Use 8+ characters with a mix of letters, numbers and symbols."
          icon={Lock}
          placeholder="Create a password"
          autoComplete="new-password"
          value={formData.password}
          onChange={handleChange}
          required
        />

        <TextField
          id="register-confirm"
          name="confirmPassword"
          type="password"
          label="Confirm password"
          icon={LockKeyhole}
          placeholder="Type it again"
          autoComplete="new-password"
          value={formData.confirmPassword}
          onChange={handleChange}
          error={mismatch ? "Passwords don't match yet." : undefined}
          required
        />

        {errorMsg && <Alert title="Couldn't create your account">{errorMsg}</Alert>}
        {successMsg && <Alert tone="safe">{successMsg}</Alert>}

        <SubmitButton loading={loading} disabled={mismatch} loadingText="Creating account…" className="w-full">
          Create account
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
