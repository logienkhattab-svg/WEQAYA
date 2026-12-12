import "./Splash.css";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Splash() {
  
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => navigate("/welcome"), 2500);
    return () => clearTimeout(timer);
  }, [navigate]);


  return (
    <div className="splash">
      {/* البقعة الخضرا فوق */}
      <div className="splash-blob" />

      {/* علامة الزائد فوق على اليمين */}
      <div className="splash-plus">
        <span />
        <span />
      </div>

      {/* اللوجو */}
      <svg className="splash-logo" viewBox="0 0 100 100" fill="none">
        <path
          d="M50 88 C20 62 8 48 8 32 C8 18 19 8 32 8 C40 8 47 12 50 18 C53 12 60 8 68 8 C81 8 92 18 92 32 C92 48 80 62 50 88 Z"
          stroke="#1c5c4c"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d="M22 40 H38 L46 26 L56 54 L64 40 H80"
          stroke="#1c5c4c"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="80" cy="76" r="17" fill="#1c5c4c" />
        <path d="M80 67 V85 M71 76 H89" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </svg>

      <h1 className="splash-title">MediCare</h1>
      <p className="splash-tagline">
        Your health,
        <br />
        our priority
      </p>

      {/* الموجات اللي تحت */}
      <svg className="splash-waves" viewBox="0 0 420 260" preserveAspectRatio="none">
        <path
          d="M0 80 C80 40 160 100 240 80 C320 60 360 10 420 20 L420 260 L0 260 Z"
          fill="#2c6c58"
        />
        <path
          d="M0 130 C80 110 160 150 240 120 C320 90 370 60 420 70 L420 260 L0 260 Z"
          fill="#689888"
        />
      </svg>

      {/* الكبسولة */}
      <div className="splash-capsule">
        <div className="cap-white" />
        <div className="cap-coral" />
      </div>
    </div>
  );
}

export default Splash;