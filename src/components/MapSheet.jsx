import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./MapSheet.css";

const dot = (color) =>
  L.divIcon({
    className: "map-dot",
    html: `<span style="background:${color}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });

function MapSheet({ place, me, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const map = L.map(ref.current, { zoomControl: false }).setView(
      [place.lat, place.lon],
      15
    );

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    L.marker([place.lat, place.lon], { icon: dot("#d83838") })
      .addTo(map)
      .bindPopup(place.name);
    L.marker([me.lat, me.lon], { icon: dot("#1c5c4c") }).addTo(map);

    L.polyline(
      [
        [me.lat, me.lon],
        [place.lat, place.lon],
      ],
      { color: "#1c5c4c", weight: 4, dashArray: "8 8" }
    ).addTo(map);

    map.fitBounds(
      [
        [me.lat, me.lon],
        [place.lat, place.lon],
      ],
      { padding: [50, 50] }
    );

    return () => map.remove();
  }, [place, me]);

  return createPortal(
    <div className="map-overlay" onClick={onClose}>
      <div className="map-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="map-head">
          <div>
            <b>{place.name}</b>
            <p>{place.km.toFixed(1)} km away</p>
          </div>
          <button className="map-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="map-box" ref={ref} />
        <p className="map-legend">
          <i style={{ background: "#1c5c4c" }} /> You
          <i style={{ background: "#d83838" }} /> Pharmacy
        </p>
      </div>
    </div>,
    document.getElementById("root")
  );
}

export default MapSheet;