/** Centred page title: bold display word, accented full stop, optional ornament and intro line. */
export default function PageHeading({
  id,
  title,
  ornament,
  children,
}: {
  id: string;
  title: string;
  ornament?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="pt-4 pb-10 text-center sm:pt-8 sm:pb-12">
      <h1
        id={id}
        className="ink inline-flex items-baseline justify-center gap-2.5 font-display text-[clamp(2.6rem,6vw,4.65rem)] leading-none font-bold tracking-[-0.04em]"
      >
        <span>
          {title}
          <span className="ink-accent">.</span>
        </span>
        {ornament && (
          <span aria-hidden="true" className="ink-accent align-middle text-[0.55em]">
            {ornament}
          </span>
        )}
      </h1>
      {children && <p className="ink-soft mx-auto mt-4 max-w-xl text-sm leading-relaxed sm:text-base">{children}</p>}
    </div>
  );
}
