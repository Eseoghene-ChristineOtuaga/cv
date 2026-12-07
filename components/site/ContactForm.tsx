"use client";

import { useState, type FormEvent } from "react";

const ENDPOINT = "https://formspree.io/f/mwpnzjnp";

type Status =
  | { state: "idle" }
  | { state: "sending" }
  | { state: "success"; message: string }
  | { state: "error"; message: string };

const fields = [
  { name: "name", label: "Name", type: "text", autoComplete: "name", placeholder: "Your name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@domain.com" },
] as const;

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const sending = status.state === "sending";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const missing = ["name", "email", "message"].some((key) => !String(data.get(key) ?? "").trim());

    if (missing) {
      setStatus({ state: "error", message: "Please fill in all fields before sending." });
      return;
    }

    setStatus({ state: "sending" });

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        setStatus({ state: "success", message: "Thanks for reaching out! I will get back to you shortly." });
        form.reset();
      } else {
        const body = await response.json().catch(() => ({}));
        const errorMsg =
          (body?.errors && body.errors.map((err: { message: string }) => err.message).join(", ")) ||
          "Oops! There was a problem sending your message. Please try again.";
        setStatus({ state: "error", message: errorMsg });
      }
    } catch {
      setStatus({ state: "error", message: "Network error. Please check your internet connection and try again." });
    }
  }

  return (
    <form action={ENDPOINT} method="POST" onSubmit={handleSubmit} noValidate className="space-y-4">
      {fields.map((field) => (
        <div key={field.name}>
          <label htmlFor={`contact-${field.name}`} className="ink-soft mb-1.5 block text-xs">
            {field.label}
          </label>
          <input id={`contact-${field.name}`} {...field} required className="field" />
        </div>
      ))}
      <div>
        <label htmlFor="contact-message" className="ink-soft mb-1.5 block text-xs">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={4}
          placeholder="Tell me about your idea, timeline, or just say hi..."
          className="field"
        />
      </div>

      {/* Honeypot: Formspree drops submissions that fill this in. */}
      <input type="text" name="_gotcha" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <button type="submit" disabled={sending} className="bubble px-5 py-2.5 text-sm font-medium">
        <span className="ink">{sending ? "Sending..." : "Send message"}</span>
      </button>

      {status.state === "success" && (
        <p role="status" className="pt-1 text-sm text-sky-200 light:text-emerald-800">
          {status.message}
        </p>
      )}
      {status.state === "error" && (
        <p role="alert" className="pt-1 text-sm text-rose-300 light:text-amber-800">
          {status.message}
        </p>
      )}
    </form>
  );
}
