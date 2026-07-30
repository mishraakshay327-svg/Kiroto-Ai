import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ThemeToggle from "../components/ThemeToggle";
import { COMPANIONS, MOODS, LANGUAGES } from "../lib/companions";
import { renderMarkdown } from "../lib/markdown";

const STORAGE_KEY = "kiroto-chats-v1";
const MEMORY_KEY = "kiroto-memory-v1";

function loadChats() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function loadMemory() {
  if (typeof window === "undefined") return { name: "" };
  try {
    return JSON.parse(localStorage.getItem(MEMORY_KEY)) || { name: "" };
  } catch {
    return { name: "" };
  }
}

export default function Chat({ theme, setTheme }) {
  const router = useRouter();
  const [companionId, setCompanionId] = useState("best-friend");
  const [mood, setMood] = useState("friendly");
  const [language, setLanguage] = useState("hinglish");
  const [chats, setChats] = useState({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [memory, setMemory] = useState({ name: "" });
  const [listening, setListening] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const abortRef = useRef(null);
  const recognitionRef = useRef(null);
  const scrollRef = useRef(null);
  const voicesRef = useRef([]);

  // Load available system voices (async in most browsers — populate on mount + on change)
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const companion = COMPANIONS.find((c) => c.id === companionId) || COMPANIONS[0];
  const messages = chats[companionId] || [];

  // load from localStorage on mount
  useEffect(() => {
    setChats(loadChats());
    setMemory(loadMemory());
    if (router.query.companion) setCompanionId(router.query.companion);
  }, [router.query.companion]);

  // persist chats
  useEffect(() => {
    if (Object.keys(chats).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
  }, [memory]);

  // autoscroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  function setMessages(updater) {
    setChats((prev) => ({ ...prev, [companionId]: typeof updater === "function" ? updater(prev[companionId] || []) : updater }));
  }

  async function sendMessage(overrideText) {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text, ts: Date.now() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
          persona: companion.persona,
          mood,
          language,
          userName: memory.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply, ts: Date.now() }]);
      if (voiceOut) speak(data.reply);
    } catch (err) {
      if (err.name !== "AbortError") {
        setMessages((prev) => [...prev, { role: "assistant", content: `⚠️ ${err.message}`, ts: Date.now(), error: true }]);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function stopGeneration() {
    abortRef.current?.abort();
    setLoading(false);
  }

  function retryLast() {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    // remove trailing assistant message(s) after the last user message, then resend
    const idx = messages.lastIndexOf(lastUser);
    setMessages(messages.slice(0, idx + 1));
    sendMessage(lastUser.content);
  }

  function regenerate(afterIndex) {
    const trimmed = messages.slice(0, afterIndex);
    const lastUser = [...trimmed].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    setMessages(trimmed);
    sendMessage(lastUser.content);
  }

  function clearChat() {
    if (confirm(`Clear the whole conversation with ${companion.name}?`)) {
      setMessages([]);
    }
  }

  function copyMessage(text) {
    navigator.clipboard.writeText(text);
  }

  function speak(text) {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    const cleanText = text.replace(/[*`_#]/g, "");
    const utter = new SpeechSynthesisUtterance(cleanText);

    // Hindi -> read as Devanagari-native Hindi. English/Hinglish -> read with an
    // Indian English accent instead of the browser's default US/UK voice.
    const langCode = language === "hindi" ? "hi-IN" : "en-IN";
    utter.lang = langCode;

    const voices = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();

    // Prefer a voice explicitly tagged for the right locale, then one whose name
    // signals an Indian voice (varies by OS: "Heera", "Ravi", "Lekha", "India" etc.)
    const voice =
      voices.find((v) => v.lang === langCode) ||
      voices.find((v) => v.lang?.toLowerCase() === langCode.toLowerCase()) ||
      voices.find((v) => /india|hindi|heera|ravi|lekha|veena/i.test(v.name)) ||
      voices.find((v) => v.lang?.toLowerCase().startsWith(language === "hindi" ? "hi" : "en") && v.lang?.toLowerCase().includes("in"));

    if (voice) utter.voice = voice;
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  }

  function toggleListening() {
    const SpeechRecognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      alert("Voice input isn't supported in this browser. Try Chrome.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = language === "hindi" ? "hi-IN" : "en-IN";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => (prev ? prev + " " + transcript : transcript));
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recognitionRef.current = rec;
    rec.start();
    setListening(true);
  }

  const filteredMessages = search.trim()
    ? messages.filter((m) => m.content.toLowerCase().includes(search.toLowerCase()))
    : messages;

  return (
    <>
      <Head>
        <title>Chat with {companion.name} — KIROTO AI</title>
      </Head>

      <div style={{ display: "flex", height: "100vh", padding: 16, gap: 16 }}>
        {/* Sidebar */}
        {sidebarOpen && (
          <aside
            className="neu fade-up scrollbar-thin"
            style={{ width: 280, flexShrink: 0, padding: 20, overflowY: "auto", display: "flex", flexDirection: "column", gap: 20 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Link href="/">
                <span className="display" style={{ fontWeight: 700, fontSize: 18, cursor: "pointer" }}>⚡ KIROTO</span>
              </Link>
              <ThemeToggle theme={theme} setTheme={setTheme} />
            </div>

            <div>
              <label style={labelStyle}>Your name (memory)</label>
              <input
                className="neu-inset"
                style={inputStyle}
                placeholder="e.g. Akshay"
                value={memory.name}
                onChange={(e) => setMemory({ ...memory, name: e.target.value })}
              />
              <button
                className="neu-btn"
                style={{ ...smallBtn, marginTop: 8, width: "100%" }}
                onClick={() => setMemory({ name: "" })}
              >
                🗑️ Forget memory
              </button>
            </div>

            <div>
              <label style={labelStyle}>Companion</label>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 220, overflowY: "auto" }} className="scrollbar-thin">
                {COMPANIONS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCompanionId(c.id)}
                    className={c.id === companionId ? "neu-inset" : "neu-btn"}
                    style={{ ...companionBtn, textAlign: "left" }}
                  >
                    <span style={{ marginRight: 8 }}>{c.avatar}</span>
                    {c.name} <span style={{ color: "var(--text-muted)", fontSize: 12 }}>· {c.role}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={labelStyle}>Mood</label>
              <select className="neu-inset" style={inputStyle} value={mood} onChange={(e) => setMood(e.target.value)}>
                {MOODS.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Reply Language</label>
              <select className="neu-inset" style={inputStyle} value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>{l.label}</option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label style={{ ...labelStyle, marginBottom: 0 }}>🔊 Speak replies</label>
              <input type="checkbox" checked={voiceOut} onChange={(e) => setVoiceOut(e.target.checked)} />
            </div>

            <button className="neu-btn" style={{ ...smallBtn, width: "100%" }} onClick={clearChat}>
              🗑️ Clear this chat
            </button>
          </aside>
        )}

        {/* Main chat column */}
        <main className="neu fade-up" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
            <button className="neu-btn" style={{ width: 38, height: 38, borderRadius: 10 }} onClick={() => setSidebarOpen((s) => !s)}>☰</button>
            <div
              className={loading ? "glow-pulse" : ""}
              style={{ width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, background: `${companion.color}22` }}
            >
              {companion.avatar}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600 }}>{companion.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{companion.role} · {MOODS.find((m) => m.id === mood)?.label}</div>
            </div>
            <input
              className="neu-inset"
              placeholder="🔍 Search chat..."
              style={{ ...inputStyle, width: 160, margin: 0 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="scrollbar-thin" style={{ flex: 1, overflowY: "auto", padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
            {filteredMessages.length === 0 && (
              <div style={{ margin: "auto", textAlign: "center", color: "var(--text-muted)" }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{companion.avatar}</div>
                Say hi to {companion.name} 👋
              </div>
            )}
            {filteredMessages.map((m, i) => (
              <div key={m.ts + i} className="pop-in" style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div
                  className={m.role === "user" ? "" : "neu"}
                  style={{
                    maxWidth: "72%",
                    padding: "12px 16px",
                    borderRadius: 16,
                    background: m.role === "user" ? "linear-gradient(135deg, var(--accent), var(--accent-2))" : undefined,
                    color: m.role === "user" ? "#fff" : m.error ? "#f87171" : "var(--text)",
                    lineHeight: 1.55,
                    fontSize: 14.5,
                  }}
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }}
                />
                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <button onClick={() => copyMessage(m.content)} style={miniBtn}>Copy</button>
                  {m.role === "assistant" && !m.error && (
                    <button onClick={() => regenerate(messages.indexOf(m))} style={miniBtn}>Regenerate</button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="neu fade-in" style={{ alignSelf: "flex-start", padding: "12px 18px", display: "flex", gap: 5 }}>
                <span className="typing-dot" style={{ animationDelay: "0s" }}>●</span>
                <span className="typing-dot" style={{ animationDelay: "0.15s" }}>●</span>
                <span className="typing-dot" style={{ animationDelay: "0.3s" }}>●</span>
              </div>
            )}
          </div>

          {/* Input bar */}
          <div style={{ padding: 16, borderTop: "1px solid var(--border)", display: "flex", gap: 10, alignItems: "center" }}>
            <button
              onClick={toggleListening}
              className="neu-btn"
              style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0, background: listening ? "var(--accent)" : undefined, color: listening ? "#fff" : undefined }}
              title="Voice input"
            >
              🎙️
            </button>
            <input
              className="neu-inset"
              style={{ ...inputStyle, flex: 1, margin: 0 }}
              placeholder={`Message ${companion.name}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />
            {loading ? (
              <button className="neu-btn" style={{ ...smallBtn, background: "#ef4444", color: "#fff" }} onClick={stopGeneration}>
                ■ Stop
              </button>
            ) : (
              <button className="neu-btn primary" style={{ ...smallBtn, border: "none" }} onClick={() => sendMessage()}>
                Send →
              </button>
            )}
            <button className="neu-btn" style={smallBtn} onClick={retryLast} title="Retry last message">↻</button>
          </div>
        </main>
      </div>
    </>
  );
}

const labelStyle = { display: "block", fontSize: 12, color: "var(--text-muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.04em" };
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 12, border: "none", background: "transparent", color: "var(--text)", outline: "none", fontSize: 14 };
const smallBtn = { padding: "12px 18px", fontWeight: 600, fontSize: 14 };
const companionBtn = { padding: "10px 12px", borderRadius: 12, fontSize: 13.5, border: "none" };
const miniBtn = { background: "none", border: "none", color: "var(--text-muted)", fontSize: 11.5, cursor: "pointer", padding: 0 };
