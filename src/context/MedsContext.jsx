import { createContext, useContext, useState, useEffect } from "react";

const KEY = "medicare_v2";

/* ===== دوال مساعدة (بنستخدمها في أكتر من شاشة) ===== */
export const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const minutesOf = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const format12 = (time) => {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${ampm}`;
};

/* قاعدة التنبيه: كام قرص لما يفضل ننبّه؟ (غيّريها براحتك) */
export const lowThreshold = (med) =>
  med.times.length === 1 ? 3 : med.times.length * 2;

/* جدول جرعات يوم معين (مرتب بالوقت) */
export function slotsFor(meds, date) {
  const k = dateKey(date);
  const out = [];
  meds.forEach((m) => {
    if (k < m.startDate) return;
    if (m.durationDays) {
      const [y, mo, d] = m.startDate.split("-").map(Number);
      const endKey = dateKey(new Date(y, mo - 1, d + m.durationDays - 1));
      if (k > endKey) return;
    }
    m.times.forEach((t) => out.push({ key: `${m.id}@${t}`, med: m, time: t }));
  });
  return out.sort((a, b) => minutesOf(a.time) - minutesOf(b.time));
}

/* الأدوية التجريبية القديمة اللي لازم تتشال */
const SEED_IDS = ["metformin", "aspirin", "paracetamol"];

const load = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && d.meds) {
      return { ...d, meds: d.meds.filter((m) => !SEED_IDS.includes(m.id)) };
    }
  } catch {}
  return { meds: [], log: {} };
};

/* ===== الدولاب ===== */
const MedsContext = createContext(null);
export const useMeds = () => useContext(MedsContext);

export function MedsProvider({ children }) {
  const [data, setData] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {}
  }, [data]);

  const addMed = (med) =>
    setData((d) => ({
      ...d,
      meds: [...d.meds, { ...med, id: "m" + Date.now(), startDate: dateKey(new Date()) }],
    }));

  /* ← جديد: حذف دوا */
  const deleteMed = (id) =>
    setData((d) => ({ ...d, meds: d.meds.filter((m) => m.id !== id) }));

  const takeDose = (slotKey, medId, dayKey) =>
    setData((d) => {
      const dayLog = d.log[dayKey] || {};
      if (dayLog[slotKey]) return d; // اتاخد قبل كده
      return {
        ...d,
        meds: d.meds.map((m) =>
          m.id === medId ? { ...m, stock: Math.max(0, m.stock - 1) } : m
        ),
        log: { ...d.log, [dayKey]: { ...dayLog, [slotKey]: new Date().toISOString() } },
      };
    });

  return (
    <MedsContext.Provider
      value={{ meds: data.meds, log: data.log, addMed, deleteMed, takeDose }}
    >
      {children}
    </MedsContext.Provider>
  );
}