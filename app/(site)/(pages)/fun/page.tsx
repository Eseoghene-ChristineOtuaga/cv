import type { Metadata } from "next";
import ChessQuiz from "@/components/fun/ChessQuiz";
import MarshmallowRain from "@/components/fun/MarshmallowRain";
import SceneShortcuts from "@/components/fun/SceneShortcuts";
import Emblem from "@/components/site/Emblem";
import PageHeading from "@/components/site/PageHeading";
import Tag from "@/components/site/Tag";
import { getHobbies } from "@/lib/content";

export const metadata: Metadata = { title: "Fun" };

export default async function FunPage() {
  const hobbies = await getHobbies();

  return (
    <section aria-labelledby="fun-heading" className="mx-auto max-w-4xl pb-10">
      <PageHeading id="fun-heading" title="Fun" ornament="✦">
        Hobbies, experiments, and playful corners — designed to be helpful, fun &amp; sometimes just a little bit weird.
      </PageHeading>

      <ul className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
        {hobbies.map((hobby, i) => (
          <li key={`${hobby.title}-${i}`} className="surface group flex flex-col p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="ink font-display text-lg font-semibold tracking-[-0.02em] sm:text-xl">{hobby.title}</h2>
                <p className="ink-soft mt-2 text-xs leading-relaxed sm:text-sm">{hobby.text}</p>
              </div>
              <Emblem icon={hobby.icon} tone={hobby.special ? "pink" : "brand"} />
            </div>
            <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
              {hobby.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
              {hobby.special && (
                <span className="ml-auto">
                  <MarshmallowRain />
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        <ChessQuiz />
      </div>

      <h2 className="ink mt-14 mb-6 text-center font-display text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold tracking-[-0.03em]">
        Playground<span className="ink-accent">.</span>
      </h2>
      <SceneShortcuts />
    </section>
  );
}
