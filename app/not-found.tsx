import Link from "next/link";

export default function NotFound() {
  return (
    <main className="scene-fallback grid min-h-dvh place-items-center px-6 text-center">
      <div>
        <h1 className="ink font-display text-[clamp(2.6rem,6vw,4.65rem)] font-bold leading-none tracking-[-0.04em]">
          Lost at sea<span className="ink-accent">.</span>
        </h1>
        <p className="ink-soft mx-auto mt-4 max-w-md text-sm sm:text-base">
          This path doesn&apos;t lead anywhere. Let&apos;s head back to shore.
        </p>
        <Link href="/" className="bubble mt-8 inline-flex px-5 py-2.5 text-sm font-medium">
          <span className="ink">Back home</span>
        </Link>
      </div>
    </main>
  );
}
