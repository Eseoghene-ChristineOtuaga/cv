"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { settleIntro } from "@/components/scene/intro";
import { useScene } from "@/components/scene/SceneProvider";
import Navbar from "@/components/site/Navbar";
import ThemeToggle from "@/components/site/ThemeToggle";
import { prefersReducedMotion, useReducedMotion } from "@/lib/motion";
import type { Theme } from "@/lib/theme";
import { useTheme } from "@/lib/use-theme";
import { playGardenIntro, playWaterIntro, type IntroTargets } from "./introTimelines";

type Props = {
  /** Rotated through the tagline: "Developer, <trait>". */
  traits: string[];
  socials: React.ReactNode;
};

const FONT_WAIT_MS = 350;
const TRAIT_INTERVAL_MS = 2800;

export default function HomeHero({ traits, socials }: Props) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const { introRef, homeIntroDueRef, waterReady, replayBloom } = useScene();
  const sceneReady = theme === "light" || waterReady;

  const titleRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const traitRef = useRef<HTMLSpanElement>(null);
  const introCtxRef = useRef<gsap.Context | null>(null);
  const shownThemeRef = useRef<Theme | null>(null);
  const [traitIndex, setTraitIndex] = useState(0);

  const play = useCallback(
    (mode: Theme) => {
      const [title, tagline, header, hint] = [titleRef.current, taglineRef.current, headerRef.current, hintRef.current];
      if (!title || !tagline || !header || !hint) return;
      const targets: IntroTargets = { title, tagline, header, hint };

      introCtxRef.current?.revert();
      introCtxRef.current = gsap.context(() => {
        if (mode === "dark") playWaterIntro(targets, introRef.current);
        else playGardenIntro(targets);
      });
      delete document.documentElement.dataset.intro;
    },
    [introRef],
  );

  const settle = useCallback(() => {
    introCtxRef.current?.revert();
    introCtxRef.current = null;
    settleIntro(introRef.current);
    delete document.documentElement.dataset.intro;
  }, [introRef]);

  // Intro plays on arrival at the home page and on theme switches; other visits land settled.
  useEffect(() => {
    if (!sceneReady) return;
    const themeChanged = shownThemeRef.current !== null && shownThemeRef.current !== theme;
    shownThemeRef.current = theme;

    if (prefersReducedMotion() || (!homeIntroDueRef.current && !themeChanged)) {
      settle();
      return;
    }

    let cancelled = false;
    const fontsLoaded = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, FONT_WAIT_MS))]);
    fontsLoaded.then(() => {
      if (cancelled) return;
      homeIntroDueRef.current = false;
      play(theme);
    });
    return () => {
      cancelled = true;
    };
  }, [theme, sceneReady, homeIntroDueRef, play, settle]);

  useEffect(() => settle, [settle]);

  useEffect(() => {
    const el = traitRef.current;
    if (reducedMotion || traits.length < 2 || !el) return;

    const id = window.setInterval(() => {
      gsap.to(el, {
        opacity: 0,
        y: -6,
        filter: "blur(4px)",
        duration: 0.32,
        ease: "power2.in",
        onComplete: () => {
          setTraitIndex((i) => (i + 1) % traits.length);
          gsap.fromTo(
            el,
            { opacity: 0, y: 6, filter: "blur(4px)" },
            { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.42, ease: "power2.out", clearProps: "transform,filter" },
          );
        },
      });
    }, TRAIT_INTERVAL_MS);

    return () => {
      window.clearInterval(id);
      gsap.killTweensOf(el);
    };
  }, [reducedMotion, traits.length]);

  const replay = () => {
    if (theme === "light") replayBloom();
    play(theme);
  };

  const light = theme === "light";
  const trait = reducedMotion ? traits.slice(0, 2).join(" & ") : traits[traitIndex % traits.length];

  return (
    <main
      id="main"
      className="pointer-events-none relative z-10 flex min-h-dvh w-full flex-col justify-between px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 lg:p-10 lg:px-12"
    >
      <header className="flex w-full items-start justify-between gap-3 sm:gap-6">
        <h1
          ref={titleRef}
          data-intro-item
          className="group pointer-events-auto max-w-[11ch] shrink-0 font-display text-[clamp(1.95rem,5.2vw,5.25rem)] leading-[0.94] font-bold tracking-[-0.035em] drop-shadow-[0_4px_28px_rgba(255,255,255,0.12)] will-change-transform light:drop-shadow-[0_2px_18px_rgba(246,243,235,0.85)]"
        >
          <span className="ink block">Eseoghene</span>
          <span className="ink block pr-[0.08em] font-serif font-normal tracking-[-0.02em] italic">Otuaga</span>
        </h1>

        <div ref={headerRef} data-intro-item className="pointer-events-auto flex shrink-0 items-center justify-end gap-2 pt-0.5 sm:gap-4 sm:pt-1">
          <Navbar collapsible />
          <ThemeToggle />
        </div>
      </header>

      <footer className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <p
          ref={taglineRef}
          data-intro-item
          className="group pointer-events-auto max-w-[28ch] text-[clamp(1rem,2.1vw,1.65rem)] leading-tight font-light tracking-[-0.01em] will-change-transform"
        >
          <span className="ink">Developer, </span>
          <span ref={traitRef} className="ink-accent inline-block pr-[0.08em] font-serif italic">
            {trait}
          </span>
        </p>

        <div
          ref={hintRef}
          data-intro-item
          className="pointer-events-auto flex flex-wrap items-center gap-2.5 self-start text-[11px] sm:gap-3 sm:self-end sm:text-xs"
        >
          <span className="ink-soft hidden lg:inline">
            {light ? "Move to guide the dove & breeze" : "Move or click to ripple the waters"}
          </span>
          {socials}
          {!reducedMotion && (
            <button type="button" onClick={replay} className="bubble px-3.5 py-1">
              <span className="ink-soft">{light ? "Replay bloom" : "Replay drop"}</span>
            </button>
          )}
        </div>
      </footer>
    </main>
  );
}
