import { useState } from "react";
import { createPortal } from "react-dom";
import "./CalendarSheet.css";

const arrow = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function CalendarSheet({ selected, today, dotFor, onPick, onClose }) {
  // الشهر اللي معروض (بيبدأ بشهر اليوم المختار)
  const [view, setView] = useState(
    new Date(selected.getFullYear(), selected.getMonth(), 1)
  );

  const year = view.getFullYear();
  const month = view.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));

  const title = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const same = (a, b) => a.toDateString() === b.toDateString();

  return createPortal(
    <div className="cal-overlay" onClick={onClose}>
      <div className="cal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="cal-head">
          <button className="cal-arrow" onClick={() => setView(new Date(year, month - 1, 1))}>
            <svg viewBox="0 0 24 24" {...arrow}><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <b>{title}</b>
          <button className="cal-arrow" onClick={() => setView(new Date(year, month + 1, 1))}>
            <svg viewBox="0 0 24 24" {...arrow}><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>

        <div className="cal-grid cal-letters">
          {["S", "M", "T", "W", "T", "F", "S"].map((l, i) => (
            <span key={i}>{l}</span>
          ))}
        </div>

        <div className="cal-grid">
          {cells.map((date, i) =>
            date ? (
              <button
                key={i}
                className="cal-day"
                onClick={() => {
                  onPick(date);
                  onClose();
                }}
              >
                <span
                  className={
                    "cal-num" +
                    (same(date, selected) ? " selected" : "") +
                    (same(date, today) ? " today" : "")
                  }
                >
                  {date.getDate()}
                </span>
                <span className={dotFor(date) ? `dot ${dotFor(date)}` : "dot none"} />
              </button>
            ) : (
              <span key={i} />
            )
          )}
        </div>

        <button
          className="cal-today"
          onClick={() => {
            onPick(today);
            onClose();
          }}
        >
          Back to today
        </button>
      </div>
    </div>,
    document.getElementById("root")
  );
}

export default CalendarSheet;