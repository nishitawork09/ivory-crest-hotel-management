import { useEffect, useState } from "react";
import "./GlobalSettings.css";

const labels = {
  theme: "Theme",
  light: "Light",
  dark: "Dark",
};

export function useAppSettings() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("ivory-theme") || "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ivory-theme", theme);
  }, [theme]);

  return {
    theme,
    setTheme,
    language: "en",
    setLanguage: () => {},
    t: labels,
  };
}

export default function GlobalSettings() {
  const { theme, setTheme, t } = useAppSettings();

  return (
    <div className="ivory-settings" aria-label="Appearance settings">
      <button
        type="button"
        onClick={() =>
          setTheme(theme === "dark" ? "light" : "dark")
        }
        title="Toggle theme"
      >
        {theme === "dark" ? "☀️" : "🌙"} {t.theme}:{" "}
        {theme === "dark" ? t.dark : t.light}
      </button>
    </div>
  );
}
