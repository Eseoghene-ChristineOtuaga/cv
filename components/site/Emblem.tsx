import type { IconType } from "react-icons";

/** Round icon badge on the right of a card. */
export default function Emblem({ icon: Icon, tone = "brand" }: { icon: IconType; tone?: "brand" | "pink" }) {
  const colors =
    tone === "pink"
      ? "border-pink-200/35 bg-pink-300/20 text-pink-100 light:border-pink-400/30 light:bg-pink-200/40 light:text-pink-700"
      : "border-sky-200/35 bg-sky-300/15 text-sky-100 light:border-emerald-800/20 light:bg-emerald-700/10 light:text-[#166534]";

  return (
    <div
      aria-hidden="true"
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 group-hover:scale-105 ${colors}`}
    >
      <Icon className="h-5 w-5" />
    </div>
  );
}
