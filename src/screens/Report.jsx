import { useSearchParams } from "react-router-dom";
import "./Report.css";

const LABELS = [
  ["name", "Name"],
  ["age", "Age"],
  ["gender", "Gender"],
  ["blood", "Blood type"],
  ["allergies", "Allergies"],
  ["conditions", "Medical conditions"],
];

function Report() {
  const [params] = useSearchParams();

  let data = {};
  try {
    const raw = params.get("d");
    data = JSON.parse(decodeURIComponent(escape(atob(raw))));
  } catch {}

  const rows = LABELS.filter(([k]) => data[k]);
  const meds = data.meds || [];
  const contacts = [
    ["family", "Family member"],
    ["doctor", "Doctor"],
  ].filter(([k]) => data[k]);

  if (!rows.length && !meds.length && !contacts.length) {
    return (
      <div className="report">
        <h1>Patient report</h1>
        <p className="rp-empty">No data found in this QR code.</p>
      </div>
    );
  }

  return (
    <div className="report">
      <div className="rp-banner">🚨 Emergency medical information</div>
      <h1>{data.name || "Patient report"}</h1>

      <div className="rp-card">
        {rows.map(([k, label]) => (
          <div className="rp-row" key={k}>
            <span>{label}</span>
            <b>{data[k]}</b>
          </div>
        ))}
      </div>

      {meds.length > 0 && (
        <div className="rp-card">
          <h3>Current medicines</h3>
          <ul>
            {meds.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      {contacts.length > 0 && (
        <div className="rp-card">
          <h3>Emergency contacts</h3>
          {contacts.map(([k, label]) => (
            <a className="rp-call" key={k} href={`tel:${data[k]}`}>
              📞 {label}: {data[k]}
            </a>
          ))}
        </div>
      )}

      <a className="rp-amb" href="tel:123">Call ambulance (123)</a>
      <p className="rp-note">Information entered by the patient. Not verified by a doctor.</p>
    </div>
  );
}

export default Report;