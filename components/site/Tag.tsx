export default function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-white/75 light:border-[#2d4a34]/20 light:text-[#1c281e]/80">
      {children}
    </span>
  );
}
