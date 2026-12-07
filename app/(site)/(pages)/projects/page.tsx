import type { Metadata } from "next";
import ProjectGallery from "@/components/projects/ProjectGallery";
import Emblem from "@/components/site/Emblem";
import Tag from "@/components/site/Tag";
import { getProjects, getSkills } from "@/lib/content";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const [projects, skills] = await Promise.all([getProjects(), getSkills()]);

  return (
    <>
      <section aria-labelledby="projects-heading" className="pb-10">
        <div className="mx-auto max-w-3xl pt-4 pb-8 text-center sm:pt-8 sm:pb-12">
          <h1 id="projects-heading" className="ink font-display text-[clamp(2.25rem,6vw,4.75rem)] leading-[1.02] font-bold tracking-[-0.035em]">
            <span className="block">Hey there, I&apos;m Ese.</span>
            <span className="ink-accent block pr-[0.08em] font-serif font-normal italic">A Developer.</span>
          </h1>
          <p className="ink-soft mx-auto mt-5 max-w-xl px-2 text-sm leading-relaxed sm:text-base md:text-[17px]">
            I&apos;m passionate about building things that are useful and beautiful — more than that, I love building for
            the fun of it. <span className="ink-accent pr-[0.08em] font-serif italic">As Iroh says, good tea is its own reward.</span>
          </p>
        </div>
        <ProjectGallery projects={projects} />
      </section>

      {skills.length > 0 && (
        <section aria-labelledby="toolkit-heading" className="pt-10 pb-6">
          <h2 id="toolkit-heading" className="ink mb-8 text-center font-display text-[clamp(1.8rem,4vw,2.75rem)] font-bold tracking-[-0.03em]">
            Toolkit<span className="ink-accent">.</span>
          </h2>
          <ul className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
            {skills.map((skill, i) => (
              <li key={`${skill.title}-${i}`} className="surface group p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="ink font-display text-lg font-semibold tracking-[-0.02em]">{skill.title}</h3>
                    <p className="ink-soft mt-2 text-xs leading-relaxed sm:text-sm">{skill.text}</p>
                  </div>
                  <Emblem icon={skill.icon} />
                </div>
                {skill.pills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {skill.pills.map((pill) => (
                      <Tag key={pill}>{pill}</Tag>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
