import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Input from "../components/Input";

function ForgotPassword() {
  const [sent, setSent] = useState(false); // الورقة: اتبعت ولا لأ؟

  return (
    <AuthLayout title="Forgot Password" subtitle="Enter your email to reset it">
      <Input icon="mail" type="email" placeholder="Email Address" />

      <button className="btn-primary" onClick={() => setSent(true)}>
        Send Reset Link
      </button>

      {sent && (
        <p className="auth-success">
          If this email exists, a reset link has been sent ✓
        </p>
      )}

      <p className="auth-switch">
        Remember it? <Link to="/login">Log In</Link>
      </p>
    </AuthLayout>
  );
}

export default ForgotPassword;