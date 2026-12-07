"use client";

import { useRouter } from "next/navigation";
import { useScene } from "@/components/scene/SceneProvider";
import type { Theme } from "@/lib/theme";
import { setTheme } from "@/lib/use-theme";

const scenes: { theme: Theme; title: string; text: string; glyph: string }[] = [
  {
    theme: "dark",
    title: "Dark Waters",
    text: "A GPU-simulated water surface in Three.js shaders. Watch the droplet fall, then ripple it with your cursor.",
    glyph: "◌",
  },
  {
    theme: "light",
    title: "Garden & Dove",
    text: "An ink botanical tree that grows in, pollen on the breeze, and a dove that follows your cursor between branches.",
    glyph: "❦",
  },
];

/** Jumps to the home page in the chosen theme and replays its intro (and the garden's growth). */
export default function SceneShortcuts() {
  const router = useRouter();
  const { homeIntroDueRef, replayBloom } = useScene();

  const open = (theme: Theme) => {
    setTheme(theme);
    if (theme === "light") replayBloom();
    homeIntroDueRef.current = true;
    router.push("/");
  };

  return (
    <ul className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
      {scenes.map((scene) => (
        <li key={scene.theme}>
          <button type="button" onClick={() => open(scene.theme)} className="surface group w-full p-6 text-left sm:p-7">
            <span className="flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="ink block font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">{scene.title}</span>
                <span className="ink-soft mt-2 block text-xs leading-relaxed sm:text-sm">{scene.text}</span>
              </span>
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-sky-200/35 bg-sky-300/15 text-xl text-sky-100 transition-transform duration-300 group-hover:scale-105 light:border-emerald-800/20 light:bg-emerald-700/10 light:text-[#166534]"
              >
                {scene.glyph}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
