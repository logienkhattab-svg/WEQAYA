import { useState } from "react";
import { useMeds } from "../context/MedsContext";
import "./Records.css";

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const COLORS = ["#f0866f", "#2c7a66", "#e8b04a", "#6f9c88", "#8a7fd0"];

const colorFor = (id) => {
  let n = 0;
  for (const c of id) n += c.charCodeAt(0);
  return COLORS[n % COLORS.length];
};

const prettyDate = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

/* ← اتعدّل: الـ viewBox أطول عشان الكبسولة ما تتقصش */
function Capsule({ color }) {
  return (
    <svg className="rec-cap" viewBox="0 0 80 50">
      <g transform="rotate(-30 40 25)">
        <rect x="6" y="14" width="68" height="22" rx="11" fill="#fff" stroke="#d9d9d9" />
        <path d="M40 14 H63 A11 11 0 0 1 63 36 H40 Z" fill={color} />
      </g>
    </svg>
  );
}

function Records() {
  const { meds, log } = useMeds();
  const [filter, setFilter] = useState("all"); // all | meds | vitals
  const [day, setDay] = useState(""); // فلتر اليوم (اختياري)

  /* نحوّل السجل لقايمة جرعات اتاخدت */
  const entries = [];
  Object.keys(log).forEach((dayKey) => {
    Object.keys(log[dayKey]).forEach((slotKey) => {
      const medId = slotKey.split("@")[0];
      const med = meds.find((m) => m.id === medId);
      if (!med) return; // الدوا اتمسح
      entries.push({
        id: dayKey + slotKey,
        med,
        dayKey,
        at: log[dayKey][slotKey],
      });
    });
  });
  entries.sort((a, b) => (a.at < b.at ? 1 : -1)); // الأحدث الأول

  const shown = entries.filter((e) => !day || e.dayKey === day);
  const showMeds = filter === "all" || filter === "meds";

  const printReport = () => window.print();

  return (
    <div className="records">
      <div className="rec-head">
        <span className="rec-spacer" />
        <h1>Records</h1>
        <label className="rec-cal" aria-label="Filter by date">
          <svg viewBox="0 0 24 24" {...s}>
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
      </div>

      <div className="rec-filters">
        {[
          ["all", "All"],
          ["meds", "Medications"],
          ["vitals", "Vitals"],
        ].map(([k, label]) => (
          <button
            key={k}
            className={filter === k ? "rec-chip active" : "rec-chip"}
            onClick={() => setFilter(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {day && (
        <button className="rec-clear" onClick={() => setDay("")}>
          Showing {prettyDate(day)} ✕
        </button>
      )}

      {showMeds &&
        shown.map((e) => (
          <div className="rec-card" key={e.id}>
            <Capsule color={colorFor(e.med.id)} />
            <div className="rec-info">
              <b>{e.med.name}</b>
              <p>{e.med.dose}</p>
              <p>{prettyDate(e.dayKey)}</p>
            </div>
            <span className="rec-taken">
              Taken
              <svg viewBox="0 0 24 24" {...s}>
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
          </div>
        ))}

      {showMeds && shown.length === 0 && (
        <p className="rec-empty">No doses recorded yet. Tap “Take it” on the Home screen.</p>
      )}

      {filter === "vitals" && (
        <p className="rec-empty">No vitals yet. They’ll appear here once the bracelet is connected.</p>
      )}

      {/* ← اتعدّل: مايظهرش في Medications */}
      {filter !== "meds" && (
        <div className="rec-good">
          <p>
            Your health
            <br />
            is in good hands
          </p>
          <svg viewBox="0 0 160 60" fill="none" stroke="#d83838" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 34 H50 L62 8 L78 52 L90 34 H158" />
          </svg>
        </div>
      )}

      <button className="btn-primary rec-report" onClick={printReport}>
        Generate health report
      </button>
    </div>
  );
}

export default Records;