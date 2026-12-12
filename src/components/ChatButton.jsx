import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";

function ChatButton() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  if (pathname === "/chat") return null;

  return createPortal(
    <button
      onClick={() => navigate("/chat")}
      aria-label="Open chat"
      style={{
        position: "absolute", right: 22, bottom: 118, zIndex: 40,
        width: 52, height: 52, padding: 0, borderRadius: "50%",
        border: "none", cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "#fcfcfc", color: "#1c5c4c",
        boxShadow: "0 4px 14px rgba(28, 92, 76, 0.18)",
      }}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.5 8.5 0 01-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1121 11.5z" />
        <path d="M8.5 11.500h.01M12.5 11.500h.01M16.5 11.500h.01" />
      </svg>
    </button>,
    document.getElementById("root")
  );
}

export default ChatButton;