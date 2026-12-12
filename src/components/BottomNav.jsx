import { NavLink } from "react-router-dom";
import "./BottomNav.css";

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const items = [
  {
    to: "/home",
    label: "Home",
    icon: (
      <svg viewBox="0 0 24 24" {...s}>
        <path d="M3 11l9-8 9 8" />
        <path d="M5 10v10h14V10" />
        <path d="M10 20v-5h4v5" />
      </svg>
    ),
  },
  {
    to: "/pharmacy",
    label: "Pharmacy",
    icon: (
      <svg viewBox="0 0 24 24" {...s}>
        <path d="M4 9l1.5-5h13L20 9" />
        <path d="M4 9v11h16V9" />
        <path d="M10 20v-5h4v5" />
      </svg>
    ),
  },
  {
    to: "/emergency",
    label: "Emergency",
    icon: (
      <svg viewBox="0 0 24 24" {...s}>
        <path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z" />
      </svg>
    ),
  },
  {
    to: "/bracelet",
    label: "Bracelet",
    icon: (
      <svg viewBox="0 0 24 24" {...s}>
        <rect x="7" y="6" width="10" height="12" rx="3" />
        <path d="M9 6l.8-3h4.4l.8 3M9 18l.8 3h4.4l.8-3" />
      </svg>
    ),
  },
  {
    to: "/records",
    label: "Records",
    icon: (
      <svg viewBox="0 0 24 24" {...s}>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v4h4M9 12h6M9 16h6" />
      </svg>
    ),
  },
];

function BottomNav() {
  return (
    <nav className="bottom-nav">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}
        >
          {item.icon}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default BottomNav;