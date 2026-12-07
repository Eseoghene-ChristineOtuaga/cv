import { socials, type Social } from "@/lib/data";

export default function SocialLinks({ links = socials, label = "Social links" }: { links?: Social[]; label?: string }) {
  return (
    <ul className="flex items-center gap-1.5 sm:gap-2" aria-label={label}>
      {links.map(({ label, href, icon: Icon }) => (
        <li key={href}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors duration-300 hover:bg-white/10 hover:text-sky-200 sm:h-8 sm:w-8 light:text-[#1c281e]/70 light:hover:bg-[#2d4a34]/10 light:hover:text-[#166534]"
          >
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
