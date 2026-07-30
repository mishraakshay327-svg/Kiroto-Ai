export default function ThemeToggle({ theme, setTheme }) {
  return (
    <button
      className="neu-btn"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      style={{ width: 44, height: 44, borderRadius: 12, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}
      aria-label="Toggle theme"
      title="Toggle dark / light mode"
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}
