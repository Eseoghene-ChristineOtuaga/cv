import type { Metadata } from "next";
import Link from "next/link";
import PageHeading from "@/components/site/PageHeading";
import { getNotes } from "@/lib/content";

export const metadata: Metadata = { title: "Notes" };

export default async function NotesPage() {
  const notes = await getNotes();

  return (
    <section aria-labelledby="notes-heading" className="mx-auto max-w-2xl pb-10">
      <PageHeading id="notes-heading" title="Notes">
        Some thoughts, reflections &amp; notes on AI, code, and chess, along with experiments in progress.
      </PageHeading>

      <ul className="space-y-5">
        {notes.map((note, i) => (
          <li key={`${note.title}-${i}`} className="surface group relative p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                {note.cover && (
                  <p className="ink-accent mb-2 pr-[0.08em] font-serif text-base italic sm:text-lg">{note.cover}</p>
                )}
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">
                  {/* The stretched link sits outside `.ink`: its hover filter would trap the overlay inside the title. */}
                  {note.href ? (
                    <Link href={note.href} className="after:absolute after:inset-0 after:rounded-[inherit]">
                      <span className="ink">{note.title}</span>
                    </Link>
                  ) : (
                    <span className="ink">{note.title}</span>
                  )}
                </h2>
                <p className="ink-soft mt-1.5 text-sm leading-relaxed">{note.text}</p>
              </div>
              {note.href && (
                <span aria-hidden="true" className="ink-soft mt-1 shrink-0 text-sm transition-transform duration-300 group-hover:translate-x-1">
                  ↗
                </span>
              )}
            </div>
            <p className="ink-soft mt-3 text-[11px] tracking-[0.16em] uppercase opacity-75">{note.date || "Coming soon"}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
