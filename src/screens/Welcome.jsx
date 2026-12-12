import { Link, useNavigate } from "react-router-dom";
import "./Welcome.css";

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="welcome">
      <h2 className="welcome-small">Welcome to</h2>
      <h1 className="welcome-title">MediCare!</h1>
      <p className="welcome-tagline">
        Take care of your health
        <br />
        in the easiest way
      </p>

      {/* السماعة الطبية */}
      <svg className="welcome-steth" viewBox="0 0 370 450" fill="none">
        <path
          d="M37 27 V130 C37 220 90 265 140 265 C190 265 236 220 236 130 V27"
          stroke="#1f5c4c"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <path
          d="M140 265 V290 C140 355 175 395 215 395"
          stroke="#1f5c4c"
          strokeWidth="22"
          strokeLinecap="round"
        />
        <circle cx="37" cy="27" r="16" fill="#1f5c4c" />
        <circle cx="236" cy="27" r="16" fill="#1f5c4c" />
        <circle cx="257" cy="380" r="58" fill="#1f5c4c" />
        <circle cx="257" cy="380" r="40" fill="#c8d4cc" />
        <circle cx="257" cy="380" r="20" fill="#1f5c4c" />
        <path d="M275 180 C275 120 310 80 353 73 C355 130 330 175 275 180 Z" fill="#6f9c88" />
      </svg>

      {/* الموجة تحت */}
      <svg className="welcome-wave" viewBox="0 0 420 200" preserveAspectRatio="none">
        <path
          d="M0 200 C60 160 150 150 230 110 C300 70 350 20 420 40 L420 200 Z"
          fill="#ccd8cc"
        />
      </svg>

      <div className="welcome-bottom">
        <button className="btn-primary" onClick={() => navigate("/signup")}>
          Get Started →
        </button>
        <p className="welcome-login">
          Already have an account? <Link to="/login">Log In</Link>
        </p>
      </div>
    </div>
  );
}

export default Welcome;