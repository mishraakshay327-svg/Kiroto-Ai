import Head from "next/head";
import Link from "next/link";
import ThemeToggle from "../components/ThemeToggle";
import { COMPANIONS } from "../lib/companions";

const FEATURES = [
  { icon: "💬", title: "Real Conversations", text: "Fast, natural replies powered by Google Gemini — free to run, no vendor lock-in." },
  { icon: "🎭", title: "AI Companions", text: "13 personas — from a study buddy to a business mentor — each with their own voice." },
  { icon: "🎙️", title: "Voice In & Out", text: "Talk to KIROTO and hear it talk back, right in your browser. No extra software." },
  { icon: "🌗", title: "Dark & Light", text: "A neumorphic interface that adapts to how you like to work." },
  { icon: "🧠", title: "Local Memory", text: "Your chats and preferences stay on your device — nothing is uploaded to a database." },
  { icon: "🇮🇳", title: "English, Hindi, Hinglish", text: "Switch how KIROTO replies, mid-conversation, anytime." },
];

export default function Home({ theme, setTheme }) {
  return (
    <>
      <Head>
        <title>KIROTO AI — The Future of AI Conversation</title>
      </Head>

      <nav className="container" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "28px 24px" }}>
        <div className="display" style={{ fontWeight: 700, fontSize: 22 }}>
          ⚡ KIROTO <span className="gradient-text">AI</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <ThemeToggle theme={theme} setTheme={setTheme} />
          <Link href="/chat">
            <button className="neu-btn primary" style={{ padding: "12px 22px", fontWeight: 600, border: "none" }}>
              Open Chat
            </button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="container fade-up" style={{ textAlign: "center", padding: "90px 24px 60px" }}>
        <div
          className="neu pop-in"
          style={{
            width: 96,
            height: 96,
            borderRadius: 28,
            margin: "0 auto 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 44,
          }}
        >
          🤖
        </div>
        <h1 className="display" style={{ fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 700, margin: "0 0 16px", lineHeight: 1.05 }}>
          Welcome to <span className="gradient-text">KIROTO AI</span>
        </h1>
        <p style={{ fontSize: 20, color: "var(--text-muted)", maxWidth: 560, margin: "0 auto 36px" }}>
          The Future of AI Conversation — companions with personality, voice, and memory, built entirely for you.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/chat">
            <button className="neu-btn primary" style={{ padding: "16px 32px", fontSize: 16, fontWeight: 600, border: "none" }}>
              Start Chatting →
            </button>
          </Link>
          <a href="#companions">
            <button className="neu-btn" style={{ padding: "16px 32px", fontSize: 16, fontWeight: 600 }}>
              Meet the Companions
            </button>
          </a>
        </div>
      </header>

      {/* Stats */}
      <section className="container" style={{ display: "flex", justifyContent: "center", gap: 60, flexWrap: "wrap", padding: "20px 24px 80px" }}>
        {[
          ["13", "AI Companions"],
          ["3", "Languages"],
          ["0 ₹", "To Run It"],
        ].map(([n, label]) => (
          <div key={label} style={{ textAlign: "center" }}>
            <div className="display gradient-text" style={{ fontSize: 40, fontWeight: 700 }}>{n}</div>
            <div style={{ color: "var(--text-muted)", fontSize: 14 }}>{label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="container" style={{ padding: "20px 24px 90px" }}>
        <h2 className="display" style={{ textAlign: "center", fontSize: 32, marginBottom: 44 }}>
          Built to feel <span className="gradient-text">premium</span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
          {FEATURES.map((f) => (
            <div key={f.title} className="neu hover-lift fade-up" style={{ padding: 28 }}>
              <div style={{ fontSize: 30, marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>{f.title}</h3>
              <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 14.5, lineHeight: 1.6 }}>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Companions preview */}
      <section id="companions" className="container" style={{ padding: "20px 24px 100px" }}>
        <h2 className="display" style={{ textAlign: "center", fontSize: 32, marginBottom: 44 }}>
          Pick your <span className="gradient-text">companion</span>
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          {COMPANIONS.map((c) => (
            <Link href={`/chat?companion=${c.id}`} key={c.id}>
              <div className="neu hover-lift" style={{ padding: 22, textAlign: "center", cursor: "pointer" }}>
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    margin: "0 auto 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 26,
                    background: `${c.color}22`,
                  }}
                >
                  {c.avatar}
                </div>
                <div style={{ fontWeight: 600 }}>{c.name}</div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{c.role}</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <footer className="container" style={{ textAlign: "center", padding: "40px 24px 60px", color: "var(--text-muted)", fontSize: 13.5 }}>
        <div style={{ marginBottom: 6 }}>⚡ KIROTO AI — built by Akshay Mishra</div>
        <div>mishraakshay327@gmail.com</div>
      </footer>
    </>
  );
}
