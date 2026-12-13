import { useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { useMeds } from "../context/MedsContext";
import "./Emergency.css";

const KEY = "medicare_patient";
const DEMO_BPM = 148; // قراءة تجريبية، مش من سوار حقيقي
const AMBULANCE = "123"; // الإسعاف في مصر

const INFO_FIELDS = [
  ["name", "Name"],
  ["blood", "Blood type"],
  ["allergies", "Allergies"],
  ["conditions", "Medical conditions"],
];

const CONTACTS = [
  ["family", "Family Member"],
  ["doctor", "Doctor"],
];

/* كل البيانات اللي ممكن تظهر في التقرير */
const QR_FIELDS = [
  ["name", "Name"],
  ["age", "Age"],
  ["gender", "Gender"],
  ["blood", "Blood type"],
  ["allergies", "Allergies"],
  ["conditions", "Medical conditions"],
  ["family", "Family Member"],
  ["doctor", "Doctor"],
];

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const icons = {
  family: (
    <svg viewBox="0 0 24 24" {...s}>
      <circle cx="12" cy="7" r="4" />
      <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
    </svg>
  ),
  doctor: (
    <svg viewBox="0 0 24 24" {...s}>
      <path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z" />
    </svg>
  ),
};

const loadPatient = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

function Emergency() {
  const { meds } = useMeds();

  const [patient, setPatient] = useState(loadPatient);
  const [popup, setPopup] = useState(null); // null | "qr" | "info" | "family" | "doctor"
  const [draft, setDraft] = useState({});

  const openForm = (which) => {
    setDraft(patient);
    setPopup(which);
  };

  const save = () => {
    setPatient(draft);
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
    } catch {}
    setPopup(null);
  };

  /* ← اتعدّل: الـ QR بيفتح صفحة تقرير، وبيمشي على اختياراتك في الـ Profile */
  const show = (k) => patient.share?.[k] !== false;
  const report = {};
  QR_FIELDS.forEach(([k]) => {
    if (show(k) && patient[k]) report[k] = patient[k];
  });
  if (show("meds")) report.meds = meds.map((m) => `${m.name} ${m.dose}`);

  const encoded = encodeURIComponent(
    btoa(unescape(encodeURIComponent(JSON.stringify(report))))
  );
  const qrText = `${window.location.origin}${import.meta.env.BASE_URL}report?d=${encoded}`;

  const alertText = encodeURIComponent(
    `Emergency! ${patient.name || "I"} may need help. Heart rate: ${DEMO_BPM} bpm.`
  );

  const formFields =
    popup === "info" ? INFO_FIELDS : CONTACTS.filter(([k]) => k === popup);

  return (
    <div className="emergency">
      <svg className="em-blob" viewBox="0 0 380 230">
        <path d="M0 0 H380 C340 75 270 95 190 125 C115 153 60 195 0 228 Z" fill="#f6c4bd" />
      </svg>

      <div className="em-head">
        <h1>Emergency</h1>
      </div>

      <svg className="em-siren" viewBox="0 0 250 200">
        <path d="M125 10 V40 M40 45 L60 65 M210 45 L190 65 M5 112 H37 M213 112 H245" stroke="#d93b3b" strokeWidth="10" strokeLinecap="round" />
        <path d="M68 172 V158 C68 82 182 82 182 158 V172 Z" fill="#d93b3b" />
        <rect x="51" y="169" width="148" height="27" rx="9" fill="#8f2323" />
      </svg>

      <h2 className="em-title">Possible emergency</h2>
      <p className="em-sub">Heart rate is dangerously high: {DEMO_BPM} bpm</p>

      <button className="em-main" onClick={() => setPopup("qr")}>
        Show QR code
      </button>

      <h3 className="em-contacts-title">Emergency Contacts</h3>

      {CONTACTS.map(([k, label]) => (
        <div className="em-contact" key={k}>
          <span className="em-icon">{icons[k]}</span>
          <button className="em-info" onClick={() => openForm(k)}>
            <b>{label}</b>
            <span>{patient[k] || "Tap to add number"}</span>
          </button>
          {patient[k] && (
            <a className="em-alert" href={`sms:${patient[k]}?body=${alertText}`}>
              Send alert
            </a>
          )}
        </div>
      ))}

      <p className="em-alone">♥ You’re not alone</p>

      {popup &&
        createPortal(
          <div className="em-overlay" onClick={() => setPopup(null)}>
            <div className="em-popup" onClick={(e) => e.stopPropagation()}>
              {popup === "qr" ? (
                <>
                  <h2>Emergency QR code</h2>
                  <QRCodeSVG value={qrText} size={220} />
                  <a className="em-main" href={`tel:${AMBULANCE}`}>
                    Call ambulance ({AMBULANCE})
                  </a>
                  <button className="em-link" onClick={() => openForm("info")}>
                    Edit patient info
                  </button>
                </>
              ) : (
                <>
                  <h2>{popup === "info" ? "Patient info" : "Phone number"}</h2>
                  {formFields.map(([k, label]) => (
                    <label key={k}>
                      {label}
                      <input
                        type={popup === "info" ? "text" : "tel"}
                        value={draft[k] || ""}
                        onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                      />
                    </label>
                  ))}
                  <button className="em-main" onClick={save}>
                    Save
                  </button>
                </>
              )}
              <button className="em-link" onClick={() => setPopup(null)}>
                Close
              </button>
            </div>
          </div>,
          document.getElementById("root")
        )}
    </div>
  );
}

export default Emergency;
