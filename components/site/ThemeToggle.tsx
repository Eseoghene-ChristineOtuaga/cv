"use client";

import { useScene } from "@/components/scene/SceneProvider";
import { toggleTheme, useTheme } from "@/lib/use-theme";
import { MoonIcon, SunIcon } from "./icons";

export default function ThemeToggle() {
  const light = useTheme() === "light";
  const { energyRef } = useScene();
  const label = light ? "Switch to dark waters" : "Switch to light garden";

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="bubble round-btn"
      onClick={() => {
        energyRef.current = 0;
        toggleTheme();
      }}
    >
      {light ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
