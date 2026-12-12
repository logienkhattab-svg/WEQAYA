import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProfileExtras.css";

const KEY = "medicare_photo";

export function ProfilePhoto() {
  const [photo, setPhoto] = useState(() => localStorage.getItem(KEY));

  const pick = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      /* بنصغّر الصورة عشان ما تملاش التخزين */
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const side = Math.min(img.width, img.height);
      c.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      const data = c.toDataURL("image/jpeg", 0.85);
      try {
        localStorage.setItem(KEY, data);
        setPhoto(data);
      } catch {}
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <label className="px-photo">
      {photo ? <img src={photo} alt="Profile" /> : <span>👤</span>}
      <b>Change photo</b>
      <input type="file" accept="image/*" onChange={pick} hidden />
    </label>
  );
}

export function LogoutButton() {
  const navigate = useNavigate();
  return (
    <button className="px-logout" onClick={() => navigate("/login", { replace: true })}>
      Log out
    </button>
  );
}