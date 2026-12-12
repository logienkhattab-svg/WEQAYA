import { useState } from "react";
import { useMeds, lowThreshold } from "../context/MedsContext";
import "./Pharmacy.css";

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const storeIcon = (
  <svg viewBox="0 0 24 24" {...s}>
    <path d="M4 9l1.5-5h13L20 9" />
    <path d="M4 9v11h16V9" />
    <path d="M10 20v-5h4v5" />
  </svg>
);

/* كذا سيرفر، لو واحد وقع نجرّب اللي بعده */
const SERVERS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

/* المسافة بالكيلومتر بين نقطتين */
const distanceKm = (a, b, c, d) => {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(c - a);
  const dLon = rad(d - b);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a)) * Math.cos(rad(c)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

function Pharmacy() {
  const { meds } = useMeds();

  const [places, setPlaces] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | locating | searching | done | error
  const [message, setMessage] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [me, setMe] = useState(null);

  /* الدوا اللي أقراصه أقل حاجة */
  const fewest = [...meds].sort(
    (a, b) => a.stock - lowThreshold(a) - (b.stock - lowThreshold(b))
  )[0];

  const busy = status === "locating" || status === "searching";

  const findPharmacies = () => {
    if (!navigator.geolocation) {
      setStatus("error");
      setMessage("Your browser doesn’t support location.");
      return;
    }
    setStatus("locating");
    setMessage("");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setMe({ lat, lon });
        setStatus("searching");

        const query = `[out:json][timeout:20];node["amenity"="pharmacy"](around:5000,${lat},${lon});out 30;`;

        let data = null;
        for (const url of SERVERS) {
          try {
            const res = await fetch(url + "?data=" + encodeURIComponent(query));
            if (!res.ok) continue;
            data = await res.json();
            break;
          } catch {
            // نجرّب السيرفر اللي بعده
          }
        }

        if (!data) {
          setStatus("error");
          setMessage("Couldn’t load pharmacies right now. Please try again in a moment.");
          return;
        }

        const list = data.elements
          .map((el) => ({
            id: el.id,
            name: el.tags?.["name:en"] || el.tags?.name || "Pharmacy",
            lat: el.lat,
            lon: el.lon,
            km: distanceKm(lat, lon, el.lat, el.lon),
            hours: el.tags?.opening_hours || null,
          }))
          .sort((a, b) => a.km - b.km);

        setPlaces(list);
        setStatus("done");
        setMessage(list.length ? "" : "No pharmacies found within 5 km.");
      },
      () => {
        setStatus("error");
        setMessage("Please allow location access to find pharmacies near you.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  /* يفتح Google Maps بالاتجاهات من مكانك للصيدلية */
  const openDirections = (p) => {
    const origin = me ? `&origin=${me.lat},${me.lon}` : "";
    window.open(
      `https://www.google.com/maps/dir/?api=1${origin}&destination=${p.lat},${p.lon}&travelmode=driving`,
      "_blank"
    );
  };

  const visible = showAll ? places : places.slice(0, 3);

  return (
    <div className="pharmacy">
      <div className="ph-head">
        {/* ← اتعدّل: السهم اتشال */}
        <span className="ph-spacer" />
        <h1>Pharmacy</h1>
        <span className="ph-spacer" />
      </div>

      {fewest && (
        <div className="ph-pill">
          <svg viewBox="0 0 24 24" {...s}>
            <path d="M10.5 20.5a4.95 4.95 0 01-7-7l10-10a4.95 4.95 0 017 7z" />
            <path d="M8.5 8.5l7 7" />
          </svg>
          <span>
            {fewest.name}: {fewest.stock} tablets left
          </span>
        </div>
      )}

      <div className="ph-find">
        <div>
          <h2>
            Find your
            <br />
            nearest pharmacy
          </h2>
          <button className="ph-find-btn" onClick={findPharmacies} disabled={busy}>
            {status === "locating"
              ? "Locating…"
              : status === "searching"
              ? "Searching…"
              : "Find Pharmacy →"}
          </button>
        </div>

        <svg className="ph-shop" viewBox="0 0 200 160">
          <rect x="62" y="6" width="76" height="30" rx="6" fill="#1f5c4c" />
          <rect x="94" y="12" width="12" height="18" rx="2" fill="#fff" />
          <rect x="88" y="18" width="24" height="6" rx="2" fill="#fff" />
          <path d="M20 44 H180 L170 76 H30 Z" fill="#f0866f" />
          <path d="M60 44 L58 76 M90 44 L89 76 M120 44 L121 76 M150 44 L152 76" stroke="#fff" strokeWidth="9" />
          <rect x="30" y="76" width="140" height="70" fill="#fff" />
          <rect x="82" y="92" width="36" height="54" fill="#9fc4b6" />
        </svg>
      </div>

      <div className="ph-list-head">
        <h3>Nearest to you</h3>
        {places.length > 3 && (
          <button className="ph-see" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show less ›" : "See all ›"}
          </button>
        )}
      </div>

      {message && <p className="ph-msg">{message}</p>}

      {status === "idle" && (
        <p className="ph-msg">Tap “Find Pharmacy” to see pharmacies near you.</p>
      )}

      {visible.map((p) => (
        <div className="ph-card" key={p.id}>
          <span className="ph-icon">{storeIcon}</span>
          <div className="ph-info">
            <b>{p.name}</b>
            <p>
              {p.km.toFixed(1)} km{p.hours ? ` · ${p.hours}` : ""}
            </p>
          </div>
          <button
            className="ph-go"
            onClick={() => openDirections(p)}
            aria-label={`Directions to ${p.name}`}
          >
            <svg viewBox="0 0 24 24" {...s}>
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export default Pharmacy;