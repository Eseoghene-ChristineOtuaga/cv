import type { Metadata } from "next";
import ContactForm from "@/components/site/ContactForm";
import SocialLinks from "@/components/site/SocialLinks";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <section aria-labelledby="contact-heading" className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="ink-soft text-xs tracking-[0.18em] uppercase">Get in touch</p>
        <h1
          id="contact-heading"
          className="ink mt-2 font-display text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.02] font-bold tracking-[-0.03em]"
        >
          Let&apos;s build <span className="ink-accent pr-[0.08em] font-serif font-normal italic">something alive</span>
        </h1>
        <p className="ink-soft mt-4 text-sm leading-relaxed sm:text-base">
          Open to AI &amp; web engineering collaborations, creative tech builds, and good conversations over tea or chess.
        </p>
        <div className="mt-7">
          <SocialLinks />
        </div>
      </div>

      <div className="surface p-6 sm:p-8 lg:col-span-7">
        <ContactForm />
      </div>
    </section>
  );
}
