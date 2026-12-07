"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import gsap from "gsap";
import Tag from "@/components/site/Tag";
import type { Project } from "@/lib/data";
import { prefersReducedMotion } from "@/lib/motion";

const ALL = "All";

/** Tags shared by at least two projects make useful filters; one-offs would just add noise. */
function sharedTags(projects: Project[]) {
  const counts = new Map<string, number>();
  projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  return [...counts].filter(([, n]) => n > 1).map(([tag, count]) => ({ tag, count }));
}

// Alternating 5/7 then 7/5 columns on desktop
const spanFor = (index: number) => (index % 4 === 0 || index % 4 === 3 ? "lg:col-span-5" : "lg:col-span-7");

const canTilt = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches && !prefersReducedMotion();

function tilt(e: MouseEvent<HTMLButtonElement>) {
  if (!canTilt()) return;
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -4;
  const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 4.5;
  el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
}

export default function ProjectGallery({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState(ALL);
  const [selected, setSelected] = useState<Project | null>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const filters = sharedTags(projects);
  const visible = filter === ALL ? projects : projects.filter((p) => p.tags.includes(filter));

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        grid.children,
        { opacity: 0, y: 18, filter: "blur(6px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, stagger: 0.07, ease: "power3.out", clearProps: "transform,filter" },
      );
    }, grid);
    return () => ctx.revert();
  }, [filter]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selected) return;
    dialog.showModal();
    if (prefersReducedMotion()) return;
    const tween = gsap.fromTo(
      dialog.firstElementChild,
      { opacity: 0, y: 18, scale: 0.985, filter: "blur(6px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.45, ease: "power3.out", clearProps: "transform,filter" },
    );
    return () => {
      tween.kill();
    };
  }, [selected]);

  return (
    <>
      {filters.length > 0 && (
        <div role="group" aria-label="Filter projects by tag" className="mb-8 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {[{ tag: ALL, count: projects.length }, ...filters].map(({ tag, count }) => {
            const active = filter === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tag)}
                className={`px-3 py-1.5 text-xs font-medium sm:px-3.5 sm:text-[13px] ${
                  active
                    ? "rounded-full bg-white text-[#030508] shadow-[0_6px_22px_rgba(255,255,255,0.25)] light:bg-[#1a241b] light:text-[#f6f3eb] light:shadow-[0_6px_18px_rgba(26,36,27,0.18)]"
                    : "bubble text-fg/80"
                }`}
              >
                {tag}
                <sup className="ml-1 text-[10px] opacity-65">{count}</sup>
              </button>
            );
          })}
        </div>
      )}

      <ul ref={gridRef} className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
        {visible.map((project, index) => (
          <li key={project.title} className={`exhibit group ${spanFor(index)}`}>
            <button
              type="button"
              onClick={() => setSelected(project)}
              onMouseMove={tilt}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "";
              }}
              aria-haspopup="dialog"
              className="surface w-full p-5 text-left transition-transform duration-300 sm:p-7"
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <span
                  aria-hidden="true"
                  className="ink-soft text-base leading-none transition-transform duration-300 group-hover:translate-x-1 group-hover:translate-y-1"
                >
                  ↘
                </span>
                <div className="text-right">
                  <p className="ink-soft text-[10px] tracking-[0.2em] uppercase sm:text-[11px]">{project.tags.slice(0, 2).join(" · ")}</p>
                  <h2 className="ink chromatic mt-1 font-display text-xl font-bold tracking-[-0.025em] sm:text-2xl">{project.title}</h2>
                </div>
              </div>
              <Preview project={project} />
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <dialog
          ref={dialogRef}
          aria-labelledby="case-study-title"
          onClose={() => setSelected(null)}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-[#030508]/88 px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] text-fg backdrop-blur-2xl backdrop:bg-transparent sm:px-8 sm:py-12 light:bg-[#f6f3eb]/90"
        >
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => dialogRef.current?.close()} className="bubble px-4 py-1.5 text-xs sm:text-sm" autoFocus>
                <span className="ink-soft">← Back to projects</span>
              </button>
              {selected.status && !selected.href && (
                <span className="ink-soft text-xs tracking-[0.18em] uppercase">{selected.status}</span>
              )}
            </div>

            <div className="frame overflow-hidden">
              <Preview project={selected} large />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <h2 id="case-study-title" className="ink font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                  {selected.title}
                </h2>
                <p className="ink-soft mt-5 text-base leading-relaxed">{selected.text}</p>
              </div>

              <div className="panel rounded-3xl p-6 md:col-span-5">
                <p className="ink-soft text-xs tracking-[0.18em] uppercase">Stack &amp; details</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selected.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>
                <div className="mt-6 border-t border-current/10 pt-5">
                  {selected.href ? (
                    <a
                      href={selected.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bubble inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium"
                    >
                      <span className="ink">Open live project ↗</span>
                    </a>
                  ) : (
                    <span className="ink-soft text-sm">Status: {selected.status}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

/** Screenshot when the project has one, otherwise a typographic cover. */
function Preview({ project, large = false }: { project: Project; large?: boolean }) {
  const size = large ? "h-56 sm:h-80" : "h-52 sm:h-64";

  if (project.image) {
    return (
      <div className={`relative ${size} w-full overflow-hidden rounded-2xl border border-current/10`}>
        <Image
          src={project.image.src}
          alt={project.image.alt}
          fill
          sizes={large ? "(max-width: 900px) 100vw, 900px" : "(max-width: 1024px) 100vw, 600px"}
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex ${size} w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-[#071824] via-[#040c16] to-[#0b2333] p-5 transition-transform duration-700 group-hover:scale-[1.02] sm:p-6 light:border-[#2d4a34]/14 light:from-[#eef4e8] light:via-[#f8f5ec] light:to-[#e4ebd8]`}
    >
      <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase opacity-70 sm:text-[11px]">
        <span>{project.tags[0]}</span>
        <span>{project.href ? "Live ↗" : project.status}</span>
      </div>
      <p className="ink-accent mx-auto max-w-[16ch] text-center font-serif text-3xl leading-tight italic sm:text-4xl">{project.cover}</p>
      <div aria-hidden="true" className="flex justify-center gap-1.5">
        {project.tags.map((tag) => (
          <span key={tag} className="h-1.5 w-6 rounded-full bg-sky-300/50 light:bg-emerald-700/40" />
        ))}
      </div>
    </div>
  );
}
