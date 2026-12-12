import { useNavigate } from "react-router-dom";
import "./AuthLayout.css";

function AuthLayout({ title, subtitle, children }) {
  const navigate = useNavigate();

  return (
    <div className="auth">
      <div className="auth-blob-top" />
      <div className="auth-blob-bottom" />
      <div className="auth-plus">
        <span />
        <span />
      </div>

      <button className="auth-back" onClick={() => navigate(-1)} aria-label="Back">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <div className="auth-content">
        <h1 className="auth-title">{title}</h1>
        <p className="auth-subtitle">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

export default AuthLayout;