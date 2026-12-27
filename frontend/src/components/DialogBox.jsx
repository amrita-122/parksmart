import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";
import { Button } from "./ui/Button";
import { Field } from "./ui/Field";
import { Sheet } from "./ui/ConfirmDialog";

// OTP step of sign up: verifies the emailed code and creates the account.
export const DialogBox = ({ show, onClose, otp, setOtp, name, email, number, password }) => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!otp) {
      setError("Enter the code we sent you.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/signup`, {
        name,
        email,
        phoneNumber: number,
        password,
        otp,
      });
      localStorage.setItem("token", response.data.token);
      navigate("/");
    } catch (err) {
      console.error("Signup Error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet
      open={show}
      onClose={onClose}
      title="Check your messages"
      description="Enter the verification code we sent to finish creating your account."
    >
      <form onSubmit={handleVerify} noValidate className="mt-5">
        <Field
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder="Enter code"
          value={otp}
          error={error}
          inputClassName="text-center text-lg font-semibold tracking-[0.3em]"
          onChange={(e) => setOtp(e.target.value)}
        />
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Verify and continue
          </Button>
        </div>
      </form>
    </Sheet>
  );
};
