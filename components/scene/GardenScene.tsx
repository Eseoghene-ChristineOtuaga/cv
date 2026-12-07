"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { prefersReducedMotion } from "@/lib/motion";
import { BRANCHES, LEAVES, PERCHES, ROOTS, TRUNK } from "./gardenArt";

type Props = {
  energyRef: RefObject<number>;
  /** Changing this replays the growth animation. */
  bloomKey: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  isLeaf: boolean;
  rotation: number;
  rotSpeed: number;
};

const isPortraitViewport = () => window.innerWidth / Math.max(window.innerHeight, 1) < 0.85;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

/**
 * Light-mode backdrop: an ink botanical tree that grows in, drifting pollen and leaves pushed by a
 * pointer-driven breeze, and a dove that hops between branches and follows the cursor.
 */
export default function GardenScene({ energyRef, bloomKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const doveRef = useRef<SVGGElement>(null);
  const doveBodyRef = useRef<SVGGElement>(null);
  const doveWingRef = useRef<SVGPathElement>(null);
  const doveFeetRef = useRef<SVGPathElement>(null);
  const [portrait, setPortrait] = useState(isPortraitViewport);

  useEffect(() => {
    const onResize = () => setPortrait(isPortraitViewport());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Growth: roots → trunk → branches → leaves
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion()) return;

    const strokes = (kind: string) => Array.from(svg.querySelectorAll<SVGPathElement>(`[data-stroke="${kind}"]`));
    const ctx = gsap.context(() => {
      const paths = [...strokes("root"), ...strokes("trunk"), ...strokes("branch")];
      paths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      });

      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .to(strokes("root"), { strokeDashoffset: 0, duration: 1.05, stagger: 0.08, ease: "power2.inOut" }, 0.05)
        .to(strokes("trunk"), { strokeDashoffset: 0, duration: 1.15, ease: "power2.inOut" }, 0.18)
        .to(strokes("branch"), { strokeDashoffset: 0, duration: 1.1, stagger: 0.06 }, 0.52)
        .from("[data-leaf]", { opacity: 0, scale: 0.4, transformOrigin: "50% 50%", duration: 0.75, stagger: 0.04, ease: "back.out(1.4)" }, 0.95)
        .from(doveRef.current, { opacity: 0, duration: 0.6 }, 1.4);
    }, svg);

    return () => ctx.revert();
  }, [bloomKey]);

  // Dove: hops between perches, glides beside the cursor while it moves
  useEffect(() => {
    const svg = svgRef.current;
    const dove = doveRef.current;
    const body = doveBodyRef.current;
    const wing = doveWingRef.current;
    const feet = doveFeetRef.current;
    if (!svg || !dove || !body || !wing || !feet || prefersReducedMotion()) return;

    let x = PERCHES[0].x;
    let y = PERCHES[0].y;
    let vx = 0;
    let vy = 0;
    let facing: number = PERCHES[0].facing;
    let perch = 0;
    let followUntil = 0;
    let cursorX = x;
    let cursorY = y;
    let nextHopAt = performance.now() + 3600;
    let wingBlend = 0; // 0 perched → 1 flying

    const toSvg = (clientX: number, clientY: number) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return null;
      return new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    };

    const nearestPerch = () =>
      PERCHES.reduce((best, p, i) => (Math.hypot(p.x - x, p.y - y) < Math.hypot(PERCHES[best].x - x, PERCHES[best].y - y) ? i : best), 0);
    const randomOtherPerch = () => (perch + 1 + Math.floor(Math.random() * (PERCHES.length - 1))) % PERCHES.length;

    const follow = (clientX: number, clientY: number, offset: number, ms: number) => {
      const point = toSvg(clientX, clientY);
      if (!point) return;
      cursorX = clamp(point.x + offset, 130, 870);
      cursorY = clamp(point.y - 24, 70, 820);
      followUntil = performance.now() + ms;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "touch") follow(e.clientX, e.clientY, e.clientX > window.innerWidth / 2 ? -34 : 34, 1850);
    };
    const onPointerDown = (e: PointerEvent) => follow(e.clientX, e.clientY, 26, 2100);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let lastNow = performance.now();
    let wasFollowing = false;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (document.hidden) return;

      const t = now / 1000;
      const following = now < followUntil;
      let targetX: number;
      let targetY: number;

      if (following) {
        targetX = cursorX + Math.sin(t * 2.1) * 8;
        targetY = cursorY + Math.cos(t * 2.7) * 6;
        nextHopAt = now + 4500;
      } else {
        if (wasFollowing) perch = nearestPerch();
        else if (now > nextHopAt) {
          perch = randomOtherPerch();
          nextHopAt = now + 5200 + Math.random() * 3400;
        }
        targetX = PERCHES[perch].x;
        targetY = PERCHES[perch].y;
      }
      wasFollowing = following;

      // Spring flight with a little arc lift between branches
      const dx = targetX - x;
      const dy = targetY - y;
      const distance = Math.hypot(dx, dy);
      const lift = !following && distance > 18 ? -Math.min(28, distance * 0.14) : 0;
      const accel = following ? 5.2 : 3.4;
      const damping = following ? 0.86 : 0.88;
      vx = (vx + dx * accel * dt) * damping;
      vy = (vy + (dy + lift) * accel * dt) * damping;
      x += vx * dt * 13.2;
      y += vy * dt * 13.2;

      const airborne = following || distance > 4.5 || Math.hypot(vx, vy) > 0.35;
      if (!airborne) {
        x += (targetX - x) * 0.18;
        y += (targetY - y) * 0.18;
        facing = PERCHES[perch].facing;
      } else if (Math.abs(dx) > 2.5) {
        facing = dx < 0 ? 1 : -1;
      }

      wingBlend += ((airborne ? 1 : 0) - wingBlend) * 0.14;
      const bank = airborne ? clamp(vy * 0.45, -18, 18) : -4 * facing;
      const flap = Math.sin(t * 15.5) * wingBlend;

      dove.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      body.setAttribute("transform", `scale(${facing} 1) rotate(${(bank * facing).toFixed(2)})`);
      wing.setAttribute(
        "transform",
        `translate(-2 -14) rotate(${(flap * 42).toFixed(2)}) scale(1 ${(1 - wingBlend * 0.15 + flap * 0.55).toFixed(3)}) translate(2 14)`,
      );
      feet.setAttribute("opacity", (1 - wingBlend * 0.85).toFixed(2));
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  // Pollen motes and tiny leaves drifting on a breeze the pointer stirs up
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = prefersReducedMotion();

    let width = 0;
    let height = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Particle[] = Array.from({ length: width < 640 ? 18 : 28 }, (_, i) => {
      const isLeaf = i < 7;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (isLeaf ? 0.22 : 0.07) + Math.random() * 0.2,
        vy: (isLeaf ? 0.2 : -0.05) + Math.random() * 0.16,
        size: isLeaf ? 3.5 + Math.random() * 3.5 : 1.2 + Math.random() * 2.1,
        alpha: isLeaf ? 0.26 + Math.random() * 0.22 : 0.22 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        isLeaf,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
      };
    });

    let targetWind = 0;
    let wind = 0;
    let lastPointerX = width / 2;
    const onPointerMove = (e: PointerEvent) => {
      targetWind = clamp(targetWind + (e.clientX - lastPointerX) * 0.0055, -1, 1);
      lastPointerX = e.clientX;
    };
    const onPointerDown = () => {
      targetWind = clamp(targetWind + 0.35, -1, 1);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    let rafId = 0;
    let t = 0;
    const draw = () => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) return;
      ctx.clearRect(0, 0, width, height);
      t += 0.016;
      targetWind *= 0.965;
      wind += (targetWind - wind) * 0.045;
      energyRef.current = wind;

      for (const p of particles) {
        if (!still) {
          p.x += p.vx + Math.sin(t * 1.1 + p.phase) * (p.isLeaf ? 0.3 : 0.1) + wind * (p.isLeaf ? 0.85 : 0.4);
          p.y += p.vy + Math.cos(t * 0.9 + p.phase) * 0.08;
          p.rotation += p.rotSpeed + wind * 0.012;
          if (p.x > width + 20) p.x = -20;
          if (p.x < -20) p.x = width + 20;
          if (p.y > height + 20) p.y = -20;
          if (p.y < -20) p.y = height + 20;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.beginPath();
        if (p.isLeaf) {
          ctx.rotate(p.rotation);
          ctx.fillStyle = `rgba(68, 108, 72, ${p.alpha})`;
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size * 0.9, 0, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 0.9, 0, 0, -p.size);
        } else {
          ctx.fillStyle = `rgba(217, 179, 98, ${p.alpha})`;
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
      }
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [energyRef]);

  return (
    <div className="garden-bg absolute inset-0">
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
      <svg
        ref={svgRef}
        viewBox={portrait ? "110 20 780 960" : "0 0 1000 1000"}
        preserveAspectRatio="xMidYMid meet"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="canopySunlight" cx="38%" cy="32%" r="55%">
            <stop offset="0%" stopColor="rgba(253, 230, 138, 0.24)" />
            <stop offset="55%" stopColor="rgba(167, 201, 152, 0.16)" />
            <stop offset="100%" stopColor="rgba(167, 201, 152, 0)" />
          </radialGradient>
        </defs>
        <circle cx="510" cy="340" r="320" fill="url(#canopySunlight)" />

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {[
            ["root", ROOTS],
            ["trunk", TRUNK],
            ["branch", BRANCHES],
          ].flatMap(([kind, strokes]) =>
            (strokes as typeof ROOTS).map((s) => (
              <path key={s.d} data-stroke={kind as string} d={s.d} stroke={s.color} strokeWidth={s.width} />
            )),
          )}
        </g>

        {LEAVES.map((leaf) => (
          <g key={`${leaf.x}-${leaf.y}`} data-leaf transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}>
            <path d="M0 -22 C14 -10, 14 10, 0 22 C-14 10, -14 -10, 0 -22 Z" fill={leaf.fill} stroke="rgba(45, 74, 50, 0.35)" strokeWidth="1.3" />
            <path d="M0 -18 L0 18" stroke="rgba(45, 74, 50, 0.24)" strokeWidth="1" />
          </g>
        ))}

        <g ref={doveRef} transform={`translate(${PERCHES[0].x} ${PERCHES[0].y})`}>
          <g ref={doveBodyRef} transform="rotate(-4)">
            <path
              ref={doveFeetRef}
              d="M-2 0 L-3 -4 M3 0 L2 -4"
              fill="none"
              stroke="rgba(42, 56, 43, 0.34)"
              strokeWidth="0.95"
              strokeLinecap="round"
            />
            <path
              d="M-5 -4 C-10 -7, -12 -14, -9 -19 L-14 -21 L-10 -23 C-9 -27, -4 -27, -2 -23 C-1 -20, 0 -18, 3 -17 C9 -15, 15 -9, 22 -2 C16 -1, 10 -3, 6 -5 C2 -3, -2 -3, -5 -4 Z"
              fill="rgba(232, 227, 214, 0.62)"
              stroke="rgba(42, 56, 43, 0.36)"
              strokeWidth="1.05"
              strokeLinejoin="round"
            />
            <path
              ref={doveWingRef}
              d="M-2 -14 C4 -17, 11 -13, 15 -6 C9 -7, 3 -9, -2 -14 Z"
              fill="rgba(222, 218, 204, 0.65)"
              stroke="rgba(42, 56, 43, 0.28)"
              strokeWidth="0.9"
              strokeLinejoin="round"
            />
            <circle cx="-8.2" cy="-22.3" r="0.7" fill="rgba(42, 56, 43, 0.38)" />
          </g>
        </g>
      </svg>
    </div>
  );
}
