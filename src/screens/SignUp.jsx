import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Input from "../components/Input";

function SignUp() {
  const navigate = useNavigate();

  return (
    <AuthLayout title="Sign Up" subtitle="Create your account">
      <Input icon="user" placeholder="Full Name" />
      <Input icon="mail" type="email" placeholder="Email Address" />
      <Input icon="lock" type="password" placeholder="Password" />
      <Input icon="lock" type="password" placeholder="Confirm Password" />

      <button className="btn-primary" onClick={() => navigate("/home")}>
        Sign Up
      </button>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log In</Link>
      </p>
    </AuthLayout>
  );
}

export default SignUp;