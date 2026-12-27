import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import { Lock, Mail } from "lucide-react";
import { API_URL } from "../config";
import { AuthLayout, OrDivider } from "../components/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useToast } from "../components/ui/toastContext";

export const SignIn = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!email) next.email = "Enter your email.";
    if (!pass) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        emailorPhone: email,
        password: pass,
      });

      if (response.status === 200) {
        localStorage.setItem("token", response.data.token);
        navigate("/");
      }
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      setErrors({ form: error.response?.data?.message || "Login failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (response) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/google`, {
        token: response.credential,
      });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/";
    } catch (error) {
      console.error("Google Login Error:", error.response?.data || error.message);
      toast.error("Google sign-in failed. Please try again.");
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to find and manage your parking."
      footerText="Don't have an account?"
      footerLink="/signup"
      footerLabel="Sign up"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errors.form ? (
          <p role="alert" className="rounded-xl bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger-text">
            {errors.form}
          </p>
        ) : null}
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          icon={Mail}
          placeholder="you@example.com"
          error={errors.email}
          onChange={(e) => setEmail(e.target.value.toLowerCase())}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="current-password"
          icon={Lock}
          placeholder="Your password"
          error={errors.password}
          onChange={(e) => setPass(e.target.value.toLowerCase())}
        />
        <Button type="submit" size="lg" fullWidth loading={loading}>
          Sign in
        </Button>
      </form>

      <OrDivider />
      <div className="flex justify-center">
        <GoogleLogin onSuccess={handleGoogleLogin} onError={() => toast.error("Google sign-in failed.")} />
      </div>
    </AuthLayout>
  );
};
