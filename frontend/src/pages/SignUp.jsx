import { useState } from "react";
import axios from "axios";
import { GoogleLogin } from "@react-oauth/google";
import { Lock, Mail, Phone, User } from "lucide-react";
import { DialogBox } from "../components/DialogBox";
import { AuthLayout, OrDivider } from "../components/AuthLayout";
import { Button } from "../components/ui/Button";
import { Field } from "../components/ui/Field";
import { useToast } from "../components/ui/toastContext";
import { API_URL } from "../config";

export const SignUp = () => {
  const toast = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [number, setNumber] = useState("");
  const [showDialog, setShowDialog] = useState(false);
  const [otp, setOtp] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async (response) => {
    try {
      const res = await axios.post(`${API_URL}/api/auth/google`, {
        token: response.credential,
      });
      localStorage.setItem("token", res.data.token);
      window.location.href = "/";
    } catch (error) {
      console.error("Google Login Error:", error.response?.data || error.message);
      toast.error("Google sign-up failed. Please try again.");
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const next = {};
    if (!name) next.name = "Enter your name.";
    if (!email) next.email = "Enter your email.";
    if (!number) next.number = "Enter your phone number.";
    if (!password) next.password = "Choose a password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await axios.post(`${API_URL}/api/auth/sendotp`, {
        name,
        password,
        phoneNumber: number,
        email,
      });
      setShowDialog(true);
    } catch (error) {
      console.error("Signup Error:", error.response?.data || error.message);
      setErrors({ form: error.response?.data?.message || "Sign up failed. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. We'll send a code to verify you."
      footerText="Already have an account?"
      footerLink="/signin"
      footerLabel="Sign in"
    >
      <form onSubmit={handleSendOtp} noValidate className="space-y-4">
        {errors.form ? (
          <p role="alert" className="rounded-xl bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger-text">
            {errors.form}
          </p>
        ) : null}
        <Field
          label="Name"
          autoComplete="name"
          icon={User}
          placeholder="Your full name"
          error={errors.name}
          onChange={(e) => setName(e.target.value.toLowerCase())}
        />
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
          label="Phone number"
          type="tel"
          autoComplete="tel"
          icon={Phone}
          placeholder="1234567890"
          error={errors.number}
          onChange={(e) => setNumber(e.target.value.toLowerCase())}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          icon={Lock}
          placeholder="Choose a password"
          error={errors.password}
          onChange={(e) => setPassword(e.target.value.toLowerCase())}
        />
        <Button type="submit" size="lg" fullWidth loading={loading}>
          Send verification code
        </Button>
      </form>

      <OrDivider />
      <div className="flex justify-center">
        <GoogleLogin onSuccess={handleGoogleLogin} onError={() => toast.error("Google sign-up failed.")} />
      </div>

      <DialogBox
        show={showDialog}
        onClose={() => setShowDialog(false)}
        otp={otp}
        setOtp={setOtp}
        name={name}
        email={email}
        number={number}
        password={password}
      />
    </AuthLayout>
  );
};
