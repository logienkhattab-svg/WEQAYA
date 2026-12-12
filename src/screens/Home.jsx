import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import CalendarSheet from "../components/CalendarSheet";
import {
  useMeds,
  slotsFor,
  dateKey,
  minutesOf,
  format12,
  lowThreshold,
} from "../context/MedsContext";
import "./Home.css";

const s = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const REMIND_MIN = 5; // يفكّرك كل كام دقيقة لو ما خدتيش الدوا
const LETTERS = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKS_EACH_WAY = 26; // نص سنة قبل وبعد

/* معاد التنبيه الجاي بيتحفظ في المتصفح */
const SNOOZE_KEY = "medicare_snooze";

const loadSnooze = () => {
  try {
    return JSON.parse(localStorage.getItem(SNOOZE_KEY)) || {};
  } catch {
    return {};
  }
};

const saveSnooze = (obj) => {
  try {
    localStorage.setItem(SNOOZE_KEY, JSON.stringify(obj));
  } catch {}
};

const beep = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.frequency.value = 880;
    osc.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close();
    }, 700);
  } catch {}
};

const notify = (title, body) => {
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body });
    }
  } catch {}
};

function ActionButton({ label, primary, onClick, children }) {
  return (
    <button className="action" onClick={onClick}>
      <span className={primary ? "action-circle primary" : "action-circle"}>{children}</span>
      <span className="action-label">{label}</span>
    </button>
  );
}

function InsightCard({ color, title, link, onClick, children }) {
  return (
    <div className="insight" style={{ background: color }}>
      <p className="insight-title">{title}</p>
      {children}
      <button className="insight-link" onClick={onClick}>
        {link} ›
      </button>
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  const { meds, log, takeDose } = useMeds();

  /* الساعة بتتحدث كل 10 ثواني */
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(t);
  }, []);

  const [selected, setSelected] = useState(new Date());
  const [showCal, setShowCal] = useState(false);
  const [lowToast, setLowToast] = useState(null);

  const weekRef = useRef(null);

  /* أول يوم في الشريط (بداية أسبوع قبل النهاردة بـ 26 أسبوع) */
  const [stripStart] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - d.getDay() - WEEKS_EACH_WAY * 7);
    return d;
  });

  const todayKey = dateKey(now);
  const selKey = dateKey(selected);
  const isToday = selKey === todayKey;

  /* جرعات اليوم المختار واللي اتاخد منها */
  const slots = slotsFor(meds, selected);
  const taken = log[selKey] || {};
  const takenCount = slots.filter((x) => taken[x.key]).length;

  /* جرعات النهاردة (للـ Alarm والدوا الجاي) */
  const todaySlots = slotsFor(meds, now);
  const takenToday = log[todayKey] || {};

  /* streak: الأيام المتتالية اللي أخدتي فيها كل الجرعات */
  let streak = 0;
  if (meds.length) {
    const first = meds.map((m) => m.startDate).sort()[0];
    const d = new Date(now);
    while (dateKey(d) >= first) {
      const k = dateKey(d);
      const sl = slotsFor(meds, d);
      if (sl.length) {
        if (sl.every((x) => (log[k] || {})[x.key])) streak++;
        else if (k !== todayKey) break; // النهاردة لسه ماخلصش
      }
      d.setDate(d.getDate() - 1);
    }
  }

  /* نقطة تحت كل يوم */
  const dotFor = (d) => {
    const k = dateKey(d);
    if (k >= todayKey) return null;
    const sl = slotsFor(meds, d);
    if (sl.length === 0) return null;
    const n = sl.filter((x) => (log[k] || {})[x.key]).length;
    return n === sl.length ? "green" : "coral";
  };

  /* التاريخ والأسبوع */
  const monthName = selected.toLocaleDateString("en-US", { month: "long" });
  const monthShort = selected.toLocaleDateString("en-US", { month: "short" });
  const dayNum = selected.getDate();

  const days = Array.from({ length: WEEKS_EACH_WAY * 2 * 7 + 7 }, (_, i) => {
    const d = new Date(stripStart);
    d.setDate(stripStart.getDate() + i);
    return {
      letter: LETTERS[d.getDay()],
      date: d,
      num: d.getDate(),
      selected: dateKey(d) === selKey,
      dot: dotFor(d),
    };
  });

  /* يلف الشريط على أسبوع اليوم المختار */
  const scrollToWeek = (date, behavior = "smooth") => {
    const el = weekRef.current;
    if (!el) return;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const idx = Math.round((d - stripStart) / 86400000) - d.getDay();
    el.scrollTo({ left: idx * (el.scrollWidth / days.length), behavior });
  };

  useEffect(() => {
    scrollToWeek(new Date(), "auto");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* الدوا الجاي */
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const untaken = todaySlots.filter((x) => !takenToday[x.key]);
  const nextSlot = isToday
    ? untaken.find((x) => minutesOf(x.time) >= nowMin) || untaken[0]
    : null;

  let nextTitle;
  if (!isToday) {
    nextTitle =
      selKey < todayKey
        ? `${takenCount} of ${slots.length} doses taken`
        : `${slots.length} doses scheduled`;
  } else if (todaySlots.length === 0) {
    nextTitle = "No doses today";
  } else if (!nextSlot) {
    nextTitle = "All doses taken ✓";
  } else {
    const diff = minutesOf(nextSlot.time) - nowMin;
    if (diff < 0) nextTitle = "Dose overdue";
    else if (diff === 0) nextTitle = "Dose time now";
    else if (diff < 60) nextTitle = `Next dose in ${diff} min`;
    else {
      const h = Math.round(diff / 60);
      nextTitle = `Next dose in ${h} ${h === 1 ? "hour" : "hours"}`;
    }
  }

  /* الدوا اللي أقراصه أقرب للحد (أو تحته) */
  const fewest = [...meds].sort(
    (a, b) => a.stock - lowThreshold(a) - (b.stock - lowThreshold(b))
  )[0];
  const isLow = fewest && fewest.stock <= lowThreshold(fewest);

  /* تسجيل جرعة + تنبيه المخزون */
  const takeSlot = (slot) => {
    const m = slot.med;
    const after = Math.max(0, m.stock - 1);
    takeDose(slot.key, m.id, todayKey);

    if (m.stock > lowThreshold(m) && after <= lowThreshold(m)) {
      const msg =
        after === 0
          ? `${m.name} is finished`
          : `${m.name}: only ${after} pills left`;
      setLowToast(msg);
      notify("Low stock 💊", msg);
    }
  };

  /* ===== الـ Alarm ===== */
  const [alarmSlot, setAlarmSlot] = useState(null);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (alarmSlot) return;
    const nowMs = now.getTime();
    const snooze = loadSnooze();

    for (const x of todaySlots) {
      if (takenToday[x.key]) continue;
      const k = todayKey + x.key;

      // أول مرة: التنبيه على معاد الدوا نفسه
      if (snooze[k] === undefined) {
        const [h, mi] = x.time.split(":").map(Number);
        const t = new Date(now);
        t.setHours(h, mi, 0, 0);
        snooze[k] = t.getTime();
      }

      if (snooze[k] <= nowMs) {
        snooze[k] = nowMs + REMIND_MIN * 60000; // التنبيه الجاي بعد 5 دقايق
        saveSnooze(snooze);
        setAlarmSlot(x);
        beep();
        notify("Time for your medicine 💊", `${x.med.name} ${x.med.dose}`);
        return;
      }
    }
    saveSnooze(snooze);
  });

  const takeIt = () => {
    takeSlot(alarmSlot);
    setAlarmSlot(null);
  };

  return (
    <div className="home">
      <div className="home-bg" />

      <div className="home-top">
        <button
          className="pill-box"
          style={{ border: "none", cursor: "pointer" }}
          onClick={() => navigate("/profile")}
          aria-label="My profile"
        >
          <span className="avatar">
            <svg viewBox="0 0 24 24" {...s}>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
          </span>
          <svg className="bolt" viewBox="0 0 24 24" fill="#f2b630">
            <path d="M13 2L4 14h6l-1 8 9-12h-6z" />
          </svg>
          <b>{streak}</b>
        </button>

        <button className="pill-box date-box" onClick={() => setShowCal(true)}>
          <b>
            {monthName} {dayNum}
          </b>
          <svg viewBox="0 0 24 24" {...s}>
            <rect x="3" y="5" width="18" height="16" rx="3" />
            <path d="M3 10h18M8 3v4M16 3v4" />
          </svg>
        </button>
      </div>

      {/* ← اتعدّل: الشريط بقى يتسحب */}
      <div className="week" ref={weekRef}>
        {days.map((d) => (
          <button className="day" key={dateKey(d.date)} onClick={() => setSelected(d.date)}>
            <span className="day-letter">{d.letter}</span>
            <span className={d.selected ? "day-num selected" : "day-num"}>{d.num}</span>
            <span className={d.dot ? `dot ${d.dot}` : "dot none"} />
          </button>
        ))}
      </div>

      <svg className="mascot" viewBox="0 0 400 290">
        <path d="M0 290 V130 C60 90 140 110 200 120 C270 130 340 90 400 110 V290 Z" fill="#cfe0d6" />
        <path d="M0 290 V195 C80 155 160 195 240 175 C310 155 360 165 400 180 V290 Z" fill="#b0ccc0" />
        <path d="M60 185 C55 130 95 100 135 92 C142 145 110 180 60 185 Z" fill="#6f9c88" />
        <path d="M340 185 C345 130 305 100 265 92 C258 145 290 180 340 185 Z" fill="#6f9c88" />
        <ellipse cx="200" cy="268" rx="85" ry="9" fill="#8fb3a2" opacity="0.6" />
        <rect x="130" y="20" width="140" height="235" rx="70" fill="#fff" />
        <path d="M130 90 A70 70 0 0 1 270 90 V125 H130 Z" fill="#f0866f" />
        <rect x="188" y="45" width="24" height="60" rx="5" fill="#fff" />
        <rect x="170" y="63" width="60" height="24" rx="5" fill="#fff" />
        <ellipse cx="122" cy="178" rx="10" ry="25" fill="#fff" stroke="#e5e5e5" />
        <ellipse cx="278" cy="178" rx="10" ry="25" fill="#fff" stroke="#e5e5e5" />
        <circle cx="178" cy="172" r="8" fill="#17332b" />
        <circle cx="222" cy="172" r="8" fill="#17332b" />
        <ellipse cx="160" cy="190" rx="12" ry="8" fill="#f6b8b0" />
        <ellipse cx="240" cy="190" rx="12" ry="8" fill="#f6b8b0" />
        <path d="M185 192 Q200 208 215 192" stroke="#17332b" strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse cx="170" cy="258" rx="22" ry="9" fill="#5f8f7c" />
        <ellipse cx="230" cy="258" rx="22" ry="9" fill="#5f8f7c" />
      </svg>

      <h1 className="next-title">{nextTitle}</h1>
      {nextSlot && (
        <p className="next-sub">
          {nextSlot.med.name} {nextSlot.med.dose} · {format12(nextSlot.time)}
          <svg viewBox="0 0 24 24" {...s}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 11v6M12 7.5v.5" />
          </svg>
        </p>
      )}

      <div className="actions">
        <ActionButton label="Log dose" primary onClick={() => nextSlot && takeSlot(nextSlot)}>
          <svg viewBox="0 0 24 24" {...s}>
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </ActionButton>

        <ActionButton label="Vitals" onClick={() => navigate("/bracelet")}>
          <svg viewBox="0 0 24 24" {...s}>
            <path d="M2 12h5l2.5-6 4 12 2.5-6h6" />
          </svg>
        </ActionButton>

        <ActionButton label="Pharmacy" onClick={() => navigate("/pharmacy")}>
          <svg viewBox="0 0 24 24" {...s}>
            <path d="M4 9l1.5-5h13L20 9" />
            <path d="M4 9v11h16V9" />
            <path d="M10 20v-5h4v5" />
          </svg>
        </ActionButton>

        <ActionButton label="Records" onClick={() => navigate("/records")}>
          <svg viewBox="0 0 24 24" {...s}>
            <path d="M6 3h8l4 4v14H6z" />
            <path d="M14 3v4h4M9 12h6M9 16h6" />
          </svg>
        </ActionButton>
      </div>

      <div className="insights-head">
        <h3 className="insights-title">
          My daily insights · {monthShort} {dayNum}
        </h3>
        <button className="add-btn" onClick={() => navigate("/add-medicine")} aria-label="Add medicine">
          +
        </button>
      </div>

      <div className="insights">
        <InsightCard
          color="#cce4d8"
          title={isToday ? "Today’s doses" : "Doses"}
          link="View doses"
          onClick={() => navigate("/records")}
        >
          <p className="big">
            {takenCount}/{slots.length}
          </p>
          <p className="small">{isToday ? "taken so far" : "taken"}</p>
          <div className="dots">
            {slots.map((x) => (
              <i key={x.key} className={taken[x.key] ? "filled" : ""} />
            ))}
          </div>
        </InsightCard>

        {fewest && (
          <InsightCard
            color={isLow ? "#f8d0c8" : "#e4ece8"}
            title={isLow ? "Low stock alert" : "Pills left"}
            link="Find pharmacy"
            onClick={() => navigate("/pharmacy")}
          >
            <p className="big">{fewest.stock}</p>
            <p className="small">{fewest.name} tablets left</p>
          </InsightCard>
        )}

        <InsightCard color="#fcfcfc" title="Heart rate" link="See vitals" onClick={() => navigate("/bracelet")}>
          <p className="big">72</p>
          <p className="small">bpm</p>
        </InsightCard>
      </div>

      {showCal && (
        <CalendarSheet
          selected={selected}
          today={now}
          dotFor={dotFor}
          onPick={(d) => {
            setSelected(d);
            scrollToWeek(d);
          }}
          onClose={() => setShowCal(false)}
        />
      )}

      {/* تنبيه المخزون */}
      {lowToast &&
        createPortal(
          <div className="toast" onClick={() => setLowToast(null)}>
            <b>Low stock 💊</b>
            <span>{lowToast}</span>
          </div>,
          document.getElementById("root")
        )}

      {/* الـ Alarm */}
      {alarmSlot &&
        createPortal(
          <div className="alarm-overlay">
            <div className="alarm-card">
              <div className="alarm-icon">💊</div>
              <h2>Time for your medicine</h2>
              <p className="alarm-med">
                {alarmSlot.med.name} {alarmSlot.med.dose}
              </p>
              <p className="alarm-time">{format12(alarmSlot.time)}</p>
              <button className="btn-primary" onClick={takeIt}>
                Take it
              </button>
              <button className="alarm-later" onClick={() => setAlarmSlot(null)}>
                Remind me in {REMIND_MIN} min
              </button>
            </div>
          </div>,
          document.getElementById("root")
        )}
    </div>
  );
}

export default Home;