import { useState } from "react";
import "./Input.css";

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const icons = {
  user: (
    <svg viewBox="0 0 24 24" {...stroke}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" {...stroke}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3.5 7.5l8.5 6 8.5-6" />
    </svg>
  ),
  lock: (
    <svg viewBox="0 0 24 24" {...stroke}>
      <rect x="5" y="11" width="14" height="10" rx="3" />
      <path d="M8 11V8a4 4 0 018 0v3" />
    </svg>
  ),
};

const eye = (
  <svg viewBox="0 0 24 24" {...stroke}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const eyeOff = (
  <svg viewBox="0 0 24 24" {...stroke}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
    <path d="M4 4l16 16" />
  </svg>
);

function Input({ icon, type = "text", placeholder }) {
  const [show, setShow] = useState(false); // الورقة: الباسورد ظاهر؟ (لأ في الأول)
  const isPassword = type === "password";

  return (
    <div className="input">
      <span className="input-icon">{icons[icon]}</span>

      <input
        type={isPassword && show ? "text" : type}
        placeholder={placeholder}
      />

      {isPassword && (
        <button type="button" className="input-eye" onClick={() => setShow(!show)}>
          {show ? eye : eyeOff}
        </button>
      )}
    </div>
  );
}

export default Input;