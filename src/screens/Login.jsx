import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Input from "../components/Input";

function Login() {
  const navigate = useNavigate();

  return (
    <AuthLayout title="Log In" subtitle="Welcome back!">
      <Input icon="mail" type="email" placeholder="Email Address" />
      <Input icon="lock" type="password" placeholder="Password" />

      <div className="auth-row">
        <label className="remember">
          <input type="checkbox" defaultChecked />
          Remember me
        </label>
        <Link to="/forgot-password" className="link">Forgot Password?</Link>
      </div>

      <button className="btn-primary" onClick={() => navigate("/home")}>
        Log In
      </button>

      <p className="auth-switch">
        Don’t have an account? <Link to="/signup">Sign Up</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;