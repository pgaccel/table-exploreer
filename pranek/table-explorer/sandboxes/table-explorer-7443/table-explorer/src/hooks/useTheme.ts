import { useEffect, useState } from "react";

const key = () => "theme:" + location.pathname.split("/app/")[0];

export function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const toggle = () =>
    setTheme((t) => {
      const next = t === "dark" ? "light" : "dark";
      try {
        localStorage.setItem(key(), next);
      } catch {
        /* ignore */
      }
      return next;
    });
  return [theme, toggle] as const;
}
