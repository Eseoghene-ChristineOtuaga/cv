import type { Metadata } from "next";
import Link from "next/link";
import PageHeading from "@/components/site/PageHeading";
import { mentors } from "@/lib/data";

export const metadata: Metadata = { title: "My Mentors & Guides" };

export default function MentorsPage() {
  return (
    <article aria-labelledby="mentors-heading" className="mx-auto max-w-3xl pb-10">
      <PageHeading id="mentors-heading" title="My Mentors & Guides">
        The people who made the craft feel welcoming early on, turning intimidating concepts into curiosity and joy.
      </PageHeading>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {mentors.map((m) => (
          <section key={m.name} aria-labelledby={`mentor-${m.name}`} className="surface p-6 sm:p-7">
            <h2 id={`mentor-${m.name}`} className="ink font-display text-lg font-semibold">
              {m.name}
            </h2>
            <p className="ink-soft text-xs">{m.role}</p>
            <p className="ink-soft mt-3 text-sm leading-relaxed">{m.text}</p>
            <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${m.name} links`}>
              {m.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-white/75 transition hover:border-sky-200/50 light:border-[#2d4a34]/20 light:text-[#1c281e]/80 light:hover:border-[#166534]"
                  >
                    {link.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <blockquote className="ink-accent mx-auto mt-10 max-w-2xl pr-[0.08em] text-center font-serif text-lg leading-snug italic sm:text-xl">
        &ldquo;Their work reminds me that learning is a continuous journey and creativity has no ceiling. As Angela often
        says — the best way to learn is by doing.&rdquo;
      </blockquote>

      <div className="mt-10 text-center">
        <Link href="/notes" className="bubble inline-flex px-4 py-1.5 text-sm">
          <span className="ink-soft">← Back to notes</span>
        </Link>
      </div>
    </article>
  );
}
