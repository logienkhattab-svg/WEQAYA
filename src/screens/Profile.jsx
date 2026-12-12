import { useState, useEffect } from "react";
import "./Profile.css";

const KEY = "medicare_patient";

const FIELDS = [
  ["name", "Name"],
  ["age", "Age", "number"],
  ["gender", "Gender", "select"],
  ["blood", "Blood type"],
  ["allergies", "Allergies (e.g. penicillin, aspirin)"],
  ["conditions", "Medical conditions"],
  ["family", "Family member phone", "tel"],
  ["doctor", "Doctor phone", "tel"],
];

const SHARE = [...FIELDS.map(([k, label]) => [k, label.split(" (")[0]]), ["meds", "Current medicines"]];

const loadPatient = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
};

/* الملفات بتتحفظ في IndexedDB لأن localStorage صغير */
const openDB = () =>
  new Promise((resolve, reject) => {
    const r = indexedDB.open("medicare_files", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("files", { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

const fileStore = async (mode, action) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", mode);
    const req = action(tx.objectStore("files"));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
};

function Profile() {
  const [patient, setPatient] = useState(loadPatient);
  const [saved, setSaved] = useState(false);
  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState("");
  const [askDelete, setAskDelete] = useState(null);

  const refresh = () =>
    fileStore("readonly", (st) => st.getAll())
      .then(setFiles)
      .catch(() => setFileError("Couldn’t open your files."));

  useEffect(() => {
    refresh();
  }, []);

  const change = (key, value) => {
    setPatient({ ...patient, [key]: value });
    setSaved(false);
  };

  const toggle = (key) =>
    change("share", { ...patient.share, [key]: patient.share?.[key] === false });

  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(patient));
      setSaved(true);
    } catch {}
  };

  const addFile = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      await fileStore("readwrite", (st) =>
        st.put({ id: Date.now() + "-" + file.name, name: file.name, blob: file })
      );
      setFileError("");
      refresh();
    } catch {
      setFileError("Couldn’t save this file.");
    }
  };

  const removeFile = async (id) => {
    if (askDelete !== id) return setAskDelete(id);
    await fileStore("readwrite", (st) => st.delete(id));
    setAskDelete(null);
    refresh();
  };

  return (
    <div className="profile">
      <h1>My profile</h1>

      <div className="pf-card">
        <h3>Patient info</h3>
        {FIELDS.map(([key, label, type]) => (
          <label key={key}>
            {label}
            {type === "select" ? (
              <select value={patient[key] || ""} onChange={(e) => change(key, e.target.value)}>
                <option value="">—</option>
                <option>Female</option>
                <option>Male</option>
              </select>
            ) : (
              <input type={type || "text"} value={patient[key] || ""} onChange={(e) => change(key, e.target.value)} />
            )}
          </label>
        ))}
      </div>

      <div className="pf-card">
        <h3>Show in emergency QR</h3>
        {SHARE.map(([key, label]) => (
          <label className="pf-check" key={key}>
            <input type="checkbox" checked={patient.share?.[key] !== false} onChange={() => toggle(key)} />
            {label}
          </label>
        ))}
      </div>

      <button className="pf-btn" onClick={save}>
        {saved ? "Saved ✓" : "Save"}
      </button>

      <div className="pf-card">
        <h3>Medical files</h3>
        {files.map((f) => (
          <div className="pf-file" key={f.id}>
            <button onClick={() => window.open(URL.createObjectURL(f.blob), "_blank")}>{f.name}</button>
            <button className="pf-del" onClick={() => removeFile(f.id)}>
              {askDelete === f.id ? "Delete?" : "✕"}
            </button>
          </div>
        ))}
        {fileError && <p>{fileError}</p>}
        <label className="pf-add">
          + Add file
          <input type="file" accept="image/*,.pdf" onChange={addFile} hidden />
        </label>
      </div>
    </div>
  );
}

export default Profile;