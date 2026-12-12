import { useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { useMeds, lowThreshold } from "../context/MedsContext";
import "./AddMedicine.css";

const DEFAULT_TIMES = {
  1: ["08:00"],
  2: ["08:00", "20:00"],
  3: ["08:00", "14:00", "20:00"],
  4: ["06:00", "12:00", "18:00", "22:00"],
};

function AddMedicine() {
  const navigate = useNavigate();
  const { meds, addMed, deleteMed } = useMeds();

  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [perDay, setPerDay] = useState(1);
  const [times, setTimes] = useState(DEFAULT_TIMES[1]);
  const [stock, setStock] = useState("");
  const [days, setDays] = useState("");
  const [error, setError] = useState("");
  const [toDelete, setToDelete] = useState(null); // ← جديد: الدوا اللي هيتمسح

  const choosePerDay = (n) => {
    setPerDay(n);
    setTimes(DEFAULT_TIMES[n]);
  };

  const changeTime = (i, value) =>
    setTimes(times.map((t, idx) => (idx === i ? value : t)));

  const save = () => {
    if (!name.trim()) return setError("Please enter the medicine name");
    if (!stock || Number(stock) <= 0) return setError("Please enter how many pills are in the box");

    addMed({
      name: name.trim(),
      dose: dose.trim(),
      times: [...times].sort(),
      stock: Number(stock),
      durationDays: days ? Number(days) : null,
    });
    navigate("/home");
  };

  const confirmDelete = () => {
    deleteMed(toDelete.id);
    setToDelete(null);
  };

  const threshold = lowThreshold({ times });

  return (
    <div className="add-med">
      <div className="add-head">
        <button className="add-back" onClick={() => navigate(-1)} aria-label="Back">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1>Add medicine</h1>
      </div>

      <label className="field-label">Medicine name</label>
      <input className="field" placeholder="e.g. Metformin" value={name} onChange={(e) => setName(e.target.value)} />

      <label className="field-label">Strength</label>
      <input className="field" placeholder="e.g. 500 mg" value={dose} onChange={(e) => setDose(e.target.value)} />

      <label className="field-label">Times per day</label>
      <div className="chips">
        {[1, 2, 3, 4].map((n) => (
          <button key={n} className={n === perDay ? "chip active" : "chip"} onClick={() => choosePerDay(n)}>
            {n}×
          </button>
        ))}
      </div>

      <label className="field-label">Dose times</label>
      <div className="times">
        {times.map((t, i) => (
          <input key={i} type="time" className="field" value={t} onChange={(e) => changeTime(i, e.target.value)} />
        ))}
      </div>

      <label className="field-label">Pills in the box</label>
      <input className="field" type="number" min="1" placeholder="e.g. 30" value={stock} onChange={(e) => setStock(e.target.value)} />

      <label className="field-label">How many days will you take it? (optional)</label>
      <input className="field" type="number" min="1" placeholder="e.g. 14 (leave empty if ongoing)" value={days} onChange={(e) => setDays(e.target.value)} />

      <p className="hint">
        You’ll get a low-stock alert when {threshold} pills are left.
      </p>

      {error && <p className="add-error">{error}</p>}

      <button className="btn-primary" onClick={save}>
        Save medicine
      </button>

      {meds.length > 0 && (
        <>
          <h2 className="my-meds-title">My medicines</h2>
          {meds.map((m) => (
            <div className="my-med" key={m.id}>
              <div>
                <b>{m.name}</b> {m.dose}
                <p>
                  {m.times.length}× a day · {m.stock} pills left
                </p>
              </div>
              <button
                className="my-med-del"
                aria-label={`Delete ${m.name}`}
                onClick={() => setToDelete(m)} /* ← اتعدّل: يفتح النافذة */
              >
                🗑️
              </button>
            </div>
          ))}
        </>
      )}

      {/* ← جديد: نافذة تأكيد الحذف بنفس شكل الـ Alarm */}
      {toDelete &&
        createPortal(
          <div className="alarm-overlay" onClick={() => setToDelete(null)}>
            <div className="alarm-card" onClick={(e) => e.stopPropagation()}>
              <div className="alarm-icon">🗑️</div>
              <h2>Delete medicine?</h2>
              <p className="alarm-med">
                {toDelete.name} {toDelete.dose}
              </p>
              <p className="alarm-time">It will be removed from your schedule.</p>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
              <button className="alarm-later" onClick={() => setToDelete(null)}>
                Cancel
              </button>
            </div>
          </div>,
          document.getElementById("root")
        )}
    </div>
  );
}

export default AddMedicine;