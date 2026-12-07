"use client";

import { useState } from "react";
import { chessPieces, chessProfile, type PieceKey } from "@/lib/data";

export default function ChessQuiz() {
  const [selected, setSelected] = useState<PieceKey | null>(null);
  const result = selected && chessPieces[selected];

  return (
    <section aria-labelledby="chess-heading" className="surface p-6 sm:p-7">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="chess-heading" className="ink font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">
            What&apos;s your chess personality?
          </h2>
          <p className="ink-soft mt-1.5 text-sm">
            Pick a piece, or challenge me on{" "}
            <a href={chessProfile} target="_blank" rel="noopener noreferrer" className="ink-accent underline underline-offset-4">
              Chess.com (@mhizdar) ↗
            </a>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(Object.keys(chessPieces) as PieceKey[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={selected === key}
                onClick={() => setSelected(key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  selected === key
                    ? "border-sky-300 bg-sky-200 text-[#030508] light:border-[#166534] light:bg-[#166534] light:text-white"
                    : "border-white/15 bg-white/4 text-white/80 hover:border-sky-200/50 light:border-[#2d4a34]/20 light:bg-white/55 light:text-[#1c281e]/80 light:hover:border-[#166534]/50"
                }`}
              >
                <span aria-hidden="true">{chessPieces[key].glyph}</span> {chessPieces[key].label}
              </button>
            ))}
          </div>
        </div>

        <div aria-live="polite" className="panel min-h-24 p-4 lg:max-w-sm">
          {result ? (
            <>
              <p className="ink font-display text-base font-semibold">
                <span aria-hidden="true">{result.glyph}</span> {result.title}
              </p>
              <p className="ink-soft mt-1 text-xs leading-relaxed sm:text-sm">{result.desc}</p>
            </>
          ) : (
            <p className="ink-soft text-xs leading-relaxed sm:text-sm">Your result shows up here.</p>
          )}
        </div>
      </div>
    </section>
  );
}
