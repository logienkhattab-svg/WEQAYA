import { useState, useEffect } from "react";
import "./Bracelet.css";

/* QR مرسوم شكل بس (مش كود حقيقي) */
function FakeQR({ color = "#1c5c4c" }) {
  const cells = [];
  const N = 11;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const finder =
        (x < 3 && y < 3) || (x > N - 4 && y < 3) || (x < 3 && y > N - 4);
      if (finder) continue;
      if ((x * 7 + y * 13 + x * y) % 3 === 0)
        cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" />);
    }
  }
  const finderAt = (x, y) => (
    <g key={x + "," + y}>
      <rect x={x} y={y} width="3" height="3" fill="none" stroke={color} strokeWidth="0.7" />
      <rect x={x + 1} y={y + 1} width="1" height="1" />
    </g>
  );
  return (
    <svg viewBox="-0.5 -0.5 12 12" fill={color}>
      {cells}
      {finderAt(0.2, 0.2)}
      {finderAt(7.8, 0.2)}
      {finderAt(0.2, 7.8)}
    </svg>
  );
}

const rand = (min, max) => Math.round(min + Math.random() * (max - min));

function Bracelet() {
  const [bpm, setBpm] = useState(72);
  const [oxygen, setOxygen] = useState(98);
  const [temp, setTemp] = useState(36.7);

  /* ← محاكاة: أرقام بتتغير شوية كل ثانيتين */
  useEffect(() => {
    const t = setInterval(() => {
      setBpm((v) => Math.min(100, Math.max(60, v + rand(-3, 3))));
      setOxygen((v) => Math.min(100, Math.max(95, v + rand(-1, 1))));
      setTemp((v) =>
        Math.min(37.4, Math.max(36.3, +(v + (Math.random() - 0.5) * 0.2).toFixed(1)))
      );
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const state = bpm > 100 ? "High" : bpm < 60 ? "Low" : "Normal";

  return (
    <div className="bracelet">
      <div className="br-bg" />

      <div className="br-head">
        <h1>My Bracelet</h1>
      </div>

      {/* كارت السوار */}
      <div className="br-device">
        <svg viewBox="0 0 400 200" className="br-watch">
          <rect x="20" y="42" width="360" height="106" rx="53" fill="#a9c7b8" />
          <circle cx="62" cy="95" r="7" fill="#8fb3a2" />
          <circle cx="92" cy="95" r="7" fill="#8fb3a2" />
          <circle cx="122" cy="95" r="7" fill="#8fb3a2" />
          <ellipse cx="200" cy="176" rx="150" ry="9" fill="#cfe0d6" />
          <rect x="130" y="4" width="160" height="186" rx="44" fill="#173f35" />
          <rect x="142" y="16" width="136" height="162" rx="34" fill="#1f5c4c" />
          <text x="210" y="70" textAnchor="middle" fontSize="34" fontWeight="800" fill="#fff" fontFamily="Nunito, sans-serif">
            {bpm}
          </text>
          <path d="M168 98 H190 L200 78 L214 116 L224 98 H252" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="210" y="146" textAnchor="middle" fontSize="17" fill="#cfe0d6" fontFamily="Nunito, sans-serif">
            bpm
          </text>
          <rect x="300" y="52" width="76" height="86" rx="10" fill="#fff" />
          <g transform="translate(308 62) scale(5.4)">
            <FakeQRInner />
          </g>
        </svg>

        <div className="br-pills">
          <span><i style={{ background: "#2c8a6a" }} /> Connected</span>
          <span><i style={{ background: "#e8b04a" }} /> Battery 82%</span>
        </div>
      </div>

      {/* النبض */}
      <div className="br-card br-hr">
        <div className="br-hr-top">
          <h3>Heart rate</h3>
          <b className={state === "Normal" ? "ok" : "warn"}>{state}</b>
        </div>
        <p className="br-big">
          {bpm} <small>bpm</small>
        </p>
        <svg viewBox="0 0 280 40" className="br-line" preserveAspectRatio="none">
          <path d="M0 22 H110 L122 4 L136 36 L146 22 H280" fill="none" stroke="#d83838" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      {/* الأكسجين والحرارة */}
      <div className="br-row">
        <div className="br-card">
          <p className="br-label">Oxygen</p>
          <p className="br-big">
            {oxygen} <small>%</small>
          </p>
        </div>
        <div className="br-card">
          <p className="br-label">Temperature</p>
          <p className="br-big">
            {temp.toFixed(1)} <small>°c</small>
          </p>
        </div>
      </div>

      {/* QR الطوارئ */}
      <div className="br-card br-qr">
        <div className="br-qr-box">
          <FakeQR />
        </div>
        <div>
          <h3>Emergency QR code</h3>
          <p className="br-red">Printed on the bracelet</p>
          <p className="br-text">
            Scan it in an emergency to see the patient’s condition. Only what the display rules allow is shown.
          </p>
        </div>
      </div>
    </div>
  );
}

/* QR صغير جوه السوار */
function FakeQRInner() {
  const cells = [];
  const N = 11;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const finder =
        (x < 3 && y < 3) || (x > N - 4 && y < 3) || (x < 3 && y > N - 4);
      if (finder) continue;
      if ((x * 7 + y * 13 + x * y) % 3 === 0)
        cells.push(<rect key={x + "-" + y} x={x} y={y} width="1" height="1" fill="#1c5c4c" />);
    }
  }
  const f = (x, y) => (
    <g key={x + "," + y}>
      <rect x={x + 0.2} y={y + 0.2} width="2.6" height="2.6" fill="none" stroke="#1c5c4c" strokeWidth="0.7" />
      <rect x={x + 1} y={y + 1} width="1" height="1" fill="#1c5c4c" />
    </g>
  );
  return (
    <g>
      {cells}
      {f(0, 0)}
      {f(8, 0)}
      {f(0, 8)}
    </g>
  );
}

export default Bracelet;