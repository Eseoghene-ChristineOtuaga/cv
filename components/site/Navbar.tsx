"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useScene } from "@/components/scene/SceneProvider";
import { navLinks } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/motion";
import { useTheme } from "@/lib/use-theme";
import { CloseIcon, MenuIcon } from "./icons";

const LEAF_REST_ANGLES = [-4.5, 2.2, -2.8, 2.8];

/**
 * Floating labels that bob on the water's ripples in dark mode, and leaves that sway in the
 * garden breeze in light mode. `collapsible` swaps the row for a menu button on small screens.
 */
export default function Navbar({ collapsible = false }: { collapsible?: boolean }) {
  const garden = useTheme() === "light";
  const pathname = usePathname();
  const { energyRef } = useScene();
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const hoveredRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = 0;
    let wind = 0;
    const hover = navLinks.map(() => 0);
    const start = performance.now();

    const move = (now: number) => {
      rafId = requestAnimationFrame(move);
      if (document.hidden) return;
      const t = (now - start) / 1000;
      const energy = energyRef.current;
      wind += (energy - wind) * 0.04;

      itemRefs.current.forEach((item, i) => {
        if (!item) return;
        let tx: number, ty: number, rot: number;
        if (garden) {
          const phase = i * 1.55;
          hover[i] += ((hoveredRef.current === i ? 1 : 0) - hover[i]) * 0.06;
          tx = Math.sin(t * 0.85 + phase) * 1.4 + wind * 3.2 + hover[i] * 1.2;
          ty = Math.cos(t * 1.15 + phase) * 1.6 + Math.abs(wind) * 0.8;
          rot =
            LEAF_REST_ANGLES[i % LEAF_REST_ANGLES.length] +
            Math.sin(t * 0.92 + phase) * 2.1 +
            Math.sin(t * 1.48 + phase * 0.7) * 0.65 +
            wind * 3.8 +
            hover[i] * 1.8;
        } else {
          const phase = i * 1.45;
          tx = Math.sin(t * (5.2 + i * 0.7) + phase) * energy * 1.65;
          ty = Math.cos(t * 1.5 + phase) * 0.45 + Math.cos(t * (6.4 + i * 0.85) + phase) * energy * 2.35;
          rot = Math.sin(t * (4.8 + i * 0.6) + phase * 1.3) * energy * 1.15;
        }
        item.style.setProperty("--tx", `${tx.toFixed(2)}px`);
        item.style.setProperty("--ty", `${ty.toFixed(2)}px`);
        item.style.setProperty("--rot", `${rot.toFixed(2)}deg`);
      });
    };
    rafId = requestAnimationFrame(move);
    return () => cancelAnimationFrame(rafId);
  }, [energyRef, garden]);

  return (
    <nav aria-label="Primary" className="pointer-events-auto relative flex items-center">
      {collapsible && <MobileMenu pathname={pathname} />}

      {garden && <LeafGradients />}
      <ul
        className={`${collapsible ? "hidden md:flex" : "flex"} flex-nowrap items-center justify-center sm:justify-end ${
          garden ? "gap-1 sm:gap-3" : "gap-2.5 sm:gap-5.5"
        }`}
      >
        {navLinks.map(({ href, label }, i) => (
          <li key={href}>
            <Link
              href={href}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              aria-current={pathname === href ? "page" : undefined}
              onPointerEnter={() => {
                hoveredRef.current = i;
              }}
              onPointerLeave={() => {
                if (hoveredRef.current === i) hoveredRef.current = null;
              }}
              className={`nav-item ${garden ? "nav-leaf px-2 py-1 sm:px-4.5 sm:py-2" : "nav-water rounded-sm"}`}
            >
              {garden && <LeafShape />}
              <span className="nav-layer nav-base relative z-10 text-[11px] font-medium tracking-wide text-fg/85 sm:text-sm md:text-[15px]">
                {label}
              </span>
              <span
                aria-hidden="true"
                className="nav-layer nav-preview ink relative z-10 pr-[0.12em] font-serif text-[15px] leading-none tracking-[0.01em] italic sm:text-lg md:text-[19px]"
              >
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        className="bubble round-btn"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open && (
        <ul
          id="mobile-nav"
          className="absolute top-full right-0 z-50 mt-2.5 flex w-44 flex-col gap-0.5 rounded-2xl border border-sky-200/20 bg-[#060c16]/90 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.72)] backdrop-blur-xl light:border-emerald-950/15 light:bg-[#f6f3eb]/95 light:shadow-[0_18px_42px_rgba(24,38,26,0.16)]"
        >
          {navLinks.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium tracking-wide transition-colors ${
                    active
                      ? "bg-sky-300/15 text-sky-200 light:bg-emerald-900/12 light:text-[#166534]"
                      : "text-white/85 hover:bg-white/10 hover:text-sky-200 light:text-[#1c281e]/90 light:hover:bg-emerald-900/8 light:hover:text-[#166534]"
                  }`}
                >
                  {label}
                  <span aria-hidden="true" className="text-xs text-sky-200/55 light:text-[#166534]/55">
                    ↗
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function LeafShape() {
  return (
    <svg aria-hidden="true" viewBox="0 0 132 60" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
      <path d="M1 36 C5 34, 9 33, 13 33" fill="none" className="leaf-vein" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 33 C26 7, 82 3, 128 24 C102 52, 42 58, 12 33 Z" className="leaf-blade" strokeLinejoin="round" />
      <path d="M14 33 Q68 27 123 24" fill="none" className="leaf-vein" strokeWidth="0.95" strokeLinecap="round" />
      <path
        d="M42 30 Q52 21 66 15 M46 31 Q56 40 70 44 M76 27 Q88 20 100 17 M78 28 Q89 36 101 38"
        fill="none"
        className="leaf-vein"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LeafGradients() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        <linearGradient id="leaf-rest" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="rgba(166, 202, 148, 0.48)" />
          <stop offset="55%" stopColor="rgba(116, 158, 108, 0.36)" />
          <stop offset="100%" stopColor="rgba(78, 118, 76, 0.42)" />
        </linearGradient>
        <linearGradient id="leaf-active" x1="10%" y1="10%" x2="90%" y2="90%">
          <stop offset="0%" stopColor="rgba(186, 218, 152, 0.68)" />
          <stop offset="55%" stopColor="rgba(104, 156, 98, 0.54)" />
          <stop offset="100%" stopColor="rgba(62, 108, 66, 0.58)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
