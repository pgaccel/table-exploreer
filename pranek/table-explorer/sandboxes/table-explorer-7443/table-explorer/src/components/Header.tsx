import { useTheme } from "../hooks/useTheme";

export function Header() {
  const [theme, toggle] = useTheme();
  return (
    <header className="h-[52px] flex items-center px-4 gap-3 border-b border-[var(--border)] bg-[var(--surface)] shrink-0">
      <h1 className="m-0 text-lg font-semibold">Table Explorer</h1>
      <span className="text-[var(--ink-muted)] text-[13px]">Browse, filter, sort, inspect and export tabular data</span>
      <button className="btn ml-auto" onClick={toggle} aria-label="Toggle dark mode">
        {theme === "dark" ? "☀ Light" : "☾ Dark"}
      </button>
    </header>
  );
}
