import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useMeds } from "../context/MedsContext";
import "./Chat.css";

const HISTORY_KEY = "medicare_chats";
const MAX_FILE_MB = 10;

const RULES = `You are a medical information assistant inside a medication reminder app.
Answer only questions about medicines, diseases, symptoms, lab tests and health.
If the question is about something else, politely say you only help with health topics.
Language: reply in English by default. Look only at the user's latest message: if it is written in Arabic script, reply in Egyptian Arabic; if it is written in Franco-Arabic (Arabic in Latin letters, like "ezay a5od el dawa"), reply in Egyptian Arabic using Arabic script; if it is in English, reply in English. If the user explicitly asks for a language, use that one.
Be clear and organized. For a medicine, cover when relevant: what it is used for, how it works, common side effects, serious warning signs, important interactions, and who should avoid it.
For a disease or symptom, cover: what it is, common causes, usual treatment options, and when to see a doctor.
If the user attaches an image or PDF (a medicine box, a prescription, a lab report), describe what you can read in it and explain it in simple words. If it is unclear, say so.
If the user's allergies or conditions are provided, check them against any medicine mentioned and warn clearly about a possible conflict.
You are not a doctor: do not diagnose, and never tell the user to start, stop or change a dose. Explain general information and send them to a doctor or pharmacist for personal decisions.
If there are signs of an emergency (chest pain, trouble breathing, stroke signs, severe allergic reaction, overdose, heavy bleeding), tell them first to call 123 (Egypt ambulance).
If you are not sure, say so instead of guessing.`;

const loadChats = () => {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
  } catch {
    return [];
  }
};

const saveChats = (list) => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {}
};

/* الملف → base64 عشان يتبعت للـ AI */
const readFile = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () =>
      resolve({ name: file.name, type: file.type, data: String(r.result).split(",")[1] });
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });

/* في السجل بنحفظ اسم الملف بس (الملف نفسه كبير على التخزين) */
const stripFiles = (msgs) =>
  msgs.map((m) =>
    m.files ? { ...m, files: m.files.map(({ name, type }) => ({ name, type })) } : m
  );

function Chat() {
  const { meds } = useMeds();
  const [chats, setChats] = useState(loadChats);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [share, setShare] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [askDelete, setAskDelete] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  const context = () => {
    if (!share) return "";
    let p = {};
    try {
      p = JSON.parse(localStorage.getItem("medicare_patient")) || {};
    } catch {}
    return `\nPatient: age ${p.age || "?"}, gender ${p.gender || "?"}, allergies: ${p.allergies || "none listed"}, conditions: ${p.conditions || "none listed"}, medicines: ${meds.map((m) => `${m.name} ${m.dose}`).join(", ") || "none"}.`;
  };

  /* حفظ المحادثة في السجل */
  const persist = (id, msgs) => {
    const title = msgs[0].text.slice(0, 40);
    const rest = chats.filter((c) => c.id !== id);
    const updated = [{ id, title, messages: msgs, updated: Date.now() }, ...rest];
    setChats(updated);
    saveChats(updated);
  };

  const newChat = () => {
    setMessages([]);
    setActiveId(null);
    setError("");
    setText("");
    setFiles([]);
    setShowHistory(false);
  };

  const openChat = (c) => {
    setMessages(c.messages);
    setActiveId(c.id);
    setError("");
    setFiles([]);
    setShowHistory(false);
  };

  const removeChat = (id) => {
    if (askDelete !== id) return setAskDelete(id);
    const updated = chats.filter((c) => c.id !== id);
    setChats(updated);
    saveChats(updated);
    setAskDelete(null);
    if (id === activeId) newChat();
  };

  const pickFiles = async (e) => {
    const picked = [...e.target.files];
    e.target.value = "";
    const ok = picked.filter((f) => f.size <= MAX_FILE_MB * 1024 * 1024);
    setError(ok.length < picked.length ? `Files must be under ${MAX_FILE_MB} MB.` : "");
    try {
      const read = await Promise.all(ok.map(readFile));
      setFiles((prev) => [...prev, ...read].slice(0, 4));
    } catch {
      setError("Couldn’t read this file.");
    }
  };

  const send = async (e) => {
    e.preventDefault();
    const q = text.trim();
    if ((!q && files.length === 0) || loading) return;

    const userMsg = {
      role: "user",
      text: q || "Please look at the attached file.",
      files,
    };
    const history = [...messages, userMsg];
    setMessages(history);
    setText("");
    setFiles([]);
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: RULES + context() }] },
          contents: history.map((m) => ({
            role: m.role,
            parts: [
              ...(m.files || [])
                .filter((f) => f.data)
                .map((f) => ({ inlineData: { mimeType: f.type, data: f.data } })),
              { text: m.text },
            ],
          })),
        }),
      });
      if (!res.ok) throw new Error(`Error ${res.status}`);
      const data = await res.json();
      const answer = data.candidates?.[0]?.content?.parts
        ?.filter((x) => !x.thought)
        .map((x) => x.text || "")
        .join("");
      if (!answer) throw new Error("Empty answer");

      const full = [...history, { role: "model", text: answer }];
      setMessages(full);
      const id = activeId || Date.now();
      setActiveId(id);
      persist(id, stripFiles(full));
    } catch (err) {
      setMessages(messages);
      setText(q);
      setFiles(userMsg.files);
      setError(`Couldn’t get an answer (${err.message}).`);
    }
    setLoading(false);
  };

  return (
    <div className="chat">
      <div className="chat-head">
        <button className="chat-menu" onClick={() => setShowHistory(true)} aria-label="Chat history">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <h1>Health assistant</h1>
        <span className="chat-menu" />
      </div>
      <p className="chat-note">AI can be wrong. Ask your doctor or pharmacist.</p>

      <label className="chat-share">
        <input type="checkbox" checked={share} onChange={(e) => setShare(e.target.checked)} />
        Share my medicines and health info with Google AI
      </label>

      <div className="chat-list">
        <p className="bubble model" dir="auto">Hi 👋 Ask me about any medicine or health topic.</p>
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`} dir="auto">
            {(m.files || []).map((f, j) =>
              f.data && f.type.startsWith("image/") ? (
                <img key={j} className="bubble-img" src={`data:${f.type};base64,${f.data}`} alt={f.name} />
              ) : (
                <span key={j} className="bubble-file">📎 {f.name}</span>
              )
            )}
            <span>{m.text}</span>
          </div>
        ))}
        {loading && <p className="bubble model">…</p>}
        {error && <p className="chat-error">{error}</p>}
        <div ref={endRef} />
      </div>

      <form className="chat-form" onSubmit={send}>
        {files.length > 0 && (
          <div className="chat-files">
            {files.map((f, i) => (
              <span className="chat-chip" key={i}>
                {f.name}
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="Remove file">
                  ✕
                </button>
              </span>
            ))}
          </div>
        )}
        <label className="chat-attach" aria-label="Attach photo or file">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4l7.9-7.9" />
          </svg>
          <input type="file" accept="image/*,.pdf" multiple onChange={pickFiles} hidden />
        </label>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type your question" dir="auto" />
        <button disabled={loading}>Send</button>
      </form>

      {showHistory &&
        createPortal(
          <div className="ch-overlay" onClick={() => setShowHistory(false)}>
            <div className="ch-drawer" onClick={(e) => e.stopPropagation()}>
              <button className="ch-new" onClick={newChat}>+ New chat</button>
              <h3>History</h3>
              {chats.length === 0 && <p className="ch-empty">No saved chats yet.</p>}
              {chats.map((c) => (
                <div className={c.id === activeId ? "ch-item active" : "ch-item"} key={c.id}>
                  <button className="ch-open" onClick={() => openChat(c)} dir="auto">
                    {c.title}
                  </button>
                  <button className="ch-del" onClick={() => removeChat(c.id)}>
                    {askDelete === c.id ? "Delete?" : "✕"}
                  </button>
                </div>
              ))}
            </div>
          </div>,
          document.getElementById("root")
        )}
    </div>
  );
}

export default Chat;