"use client";

import type { CSSProperties, ReactNode } from "react";
import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  GoogleReCaptchaContext,
  GoogleReCaptchaProvider,
  useGoogleReCaptcha,
} from "react-google-recaptcha-v3";
import {
  CONTACT_EMAIL,
  FORM_SERVICE_OPTIONS,
  RESUME_URL,
  SERVICE_SELECT_EVENT,
  SOCIAL_LINKS,
} from "@/components/siteData";
import { BUDGET_OPTIONS, SECTIONS } from "@/lib/content";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

const INFO_IDS = ["linkedin", "github", "upwork"] as const;

export default function Contact() {
  const head = SECTIONS.contact;
  const links = INFO_IDS.map((id) => SOCIAL_LINKS.find((s) => s.id === id)).filter(
    (s): s is (typeof SOCIAL_LINKS)[number] => s !== undefined
  );

  return (
    <section id="contact" className="section contact" data-scene="4" data-alpha="0.55" data-alpha-sm="0.3">
      <div className="wrap contact__grid">
        <div className="contact__left">
          <p className="eyebrow" data-reveal>
            {head.eyebrow}
          </p>
          <h2 className="h2" data-reveal style={{ "--d": "80ms" } as CSSProperties}>
            {head.title} <em className="accent">{head.accent}</em>
          </h2>
          <p className="lead" data-reveal style={{ "--d": "160ms" } as CSSProperties}>
            {head.lead}
          </p>

          <dl className="contact__info" data-reveal style={{ "--d": "240ms" } as CSSProperties}>
            <div>
              <dt className="label">Email</dt>
              <dd>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </dd>
            </div>
            {links.map((link) => (
              <div key={link.id}>
                <dt className="label">{link.title}</dt>
                <dd>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {/* A break is allowed after each slash, so a long address
                        wraps there on a phone and not in the middle of an ID. */}
                    {link.href
                      .replace(/^https?:\/\/(www\.)?/, "")
                      .split("/")
                      .map((part, i) => (
                        <Fragment key={i}>
                          {i > 0 && "/"}
                          {i > 0 && <wbr />}
                          {part}
                        </Fragment>
                      ))}
                  </a>
                </dd>
              </div>
            ))}
            <div>
              <dt className="label">Resume</dt>
              <dd>
                <a href={RESUME_URL} target="_blank" rel="noopener noreferrer">
                  View the resume <span aria-hidden="true">↗</span>
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="contact__right card" data-spot data-reveal style={{ "--d": "120ms" } as CSSProperties}>
          {RECAPTCHA_SITE_KEY ? (
            <LazyRecaptcha siteKey={RECAPTCHA_SITE_KEY}>
              <ContactForm />
            </LazyRecaptcha>
          ) : (
            <ContactForm />
          )}
        </div>
      </div>
    </section>
  );
}

type ExecuteRecaptcha = (action?: string) => Promise<string>;

/**
 * Google's reCAPTCHA script is large, so it is not loaded with the page. It
 * starts loading when the contact section comes near the screen, when a
 * service card sends the visitor there, or when the form is touched.
 *
 * The form stays where it is in the tree the whole time. Until the script is
 * ready it sees no `executeRecaptcha`, which is the state it already handles;
 * afterwards it gets the library's own function, passed up by the bridge.
 */
function LazyRecaptcha({ siteKey, children }: { siteKey: string; children: ReactNode }) {
  const [armed, setArmed] = useState(false);
  const [execute, setExecute] = useState<ExecuteRecaptcha | undefined>(undefined);

  useEffect(() => {
    if (armed) return;
    const section = document.getElementById("contact");
    if (!section) return;

    const arm = () => setArmed(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) arm();
      },
      { rootMargin: "150% 0px" }
    );
    io.observe(section);
    window.addEventListener(SERVICE_SELECT_EVENT, arm);
    section.addEventListener("focusin", arm);
    section.addEventListener("pointerdown", arm);

    return () => {
      io.disconnect();
      window.removeEventListener(SERVICE_SELECT_EVENT, arm);
      section.removeEventListener("focusin", arm);
      section.removeEventListener("pointerdown", arm);
    };
  }, [armed]);

  const handleExecute = useCallback((fn: ExecuteRecaptcha | undefined) => setExecute(() => fn), []);
  const value = useMemo(() => ({ executeRecaptcha: execute }), [execute]);

  return (
    <GoogleReCaptchaContext.Provider value={value}>
      {children}
      {armed && (
        <GoogleReCaptchaProvider reCaptchaKey={siteKey} scriptProps={{ async: true, defer: true }}>
          <RecaptchaBridge onChange={handleExecute} />
        </GoogleReCaptchaProvider>
      )}
    </GoogleReCaptchaContext.Provider>
  );
}

/** Sits inside the real provider and hands its `executeRecaptcha` upwards. */
function RecaptchaBridge({ onChange }: { onChange: (fn: ExecuteRecaptcha | undefined) => void }) {
  const { executeRecaptcha } = useGoogleReCaptcha();

  useEffect(() => {
    onChange(executeRecaptcha);
    return () => onChange(undefined);
  }, [executeRecaptcha, onChange]);

  return null;
}

function ContactForm() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    const syncServiceFromUrl = () => {
      const nextService = new URLSearchParams(window.location.search).get("service");

      if (nextService && FORM_SERVICE_OPTIONS.some((option) => option === nextService)) {
        setSelectedService(nextService);
        return;
      }

      setSelectedService("");
    };

    const handleServiceSelected = (event: Event) => {
      const nextService = (event as CustomEvent<string>).detail;
      if (FORM_SERVICE_OPTIONS.some((option) => option === nextService)) {
        setSelectedService(nextService);
      }
    };

    syncServiceFromUrl();
    window.addEventListener(SERVICE_SELECT_EVENT, handleServiceSelected as EventListener);
    window.addEventListener("popstate", syncServiceFromUrl);

    return () => {
      window.removeEventListener(SERVICE_SELECT_EVENT, handleServiceSelected as EventListener);
      window.removeEventListener("popstate", syncServiceFromUrl);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!executeRecaptcha) {
      setStatus("error");
      setErrorMessage("reCAPTCHA is still loading — please try again in a moment.");
      return;
    }

    const form = e.currentTarget;
    setStatus("sending");
    setErrorMessage("");

    let recaptchaToken: string;
    try {
      recaptchaToken = await executeRecaptcha("contact");
    } catch {
      setStatus("error");
      setErrorMessage("Could not obtain reCAPTCHA token. Try again.");
      return;
    }

    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      company: String(data.get("company") ?? ""),
      service: String(data.get("service") ?? ""),
      budget: String(data.get("budget") ?? ""),
      message: String(data.get("message") ?? ""),
      honeypot: String(data.get("website") ?? ""),
      recaptchaToken,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as {
          error?: string;
          detail?: string;
        };
        throw new Error(body.error || `Request failed (${res.status})`);
      }

      setStatus("sent");
      setSelectedService("");
      form.reset();
      setTimeout(() => setStatus("idle"), 5000);
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong. Try again.");
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="form__row">
        <div className="field">
          <label htmlFor="cf-name">Your name *</label>
          <input id="cf-name" type="text" name="name" placeholder="John Smith" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email *</label>
          <input
            id="cf-email"
            type="email"
            name="email"
            placeholder="you@company.com"
            autoComplete="email"
            required
          />
        </div>
      </div>

      <div className="form__row">
        <div className="field">
          <label htmlFor="cf-company">Company</label>
          <input
            id="cf-company"
            type="text"
            name="company"
            placeholder="Acme Corp"
            autoComplete="organization"
          />
        </div>
        <div className="field">
          <label htmlFor="cf-service">Service type *</label>
          <select
            id="cf-service"
            name="service"
            required
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
          >
            <option value="" disabled>
              Select a service...
            </option>
            {FORM_SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="cf-budget">Budget range</label>
        <select id="cf-budget" name="budget" defaultValue="">
          <option value="" disabled>
            Select range...
          </option>
          {BUDGET_OPTIONS.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="cf-message">Message *</label>
        <textarea
          id="cf-message"
          name="message"
          placeholder="Describe your project, timeline, and goals..."
          rows={5}
          required
        />
      </div>

      {/* Honeypot — must stay empty. Hidden from humans + assistive tech. */}
      <div className="form__trap" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {RECAPTCHA_SITE_KEY ? (
        <p className="form__note">
          This site is protected by reCAPTCHA and the Google{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{" "}
          and{" "}
          <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">
            Terms of Service
          </a>{" "}
          apply.
        </p>
      ) : (
        <p className="form__note form__note--warn">
          reCAPTCHA site key missing — set NEXT_PUBLIC_RECAPTCHA_SITE_KEY in .env.local.
        </p>
      )}

      <button type="submit" className="btn btn--primary form__submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send message"}
        <span className="btn__arrow" aria-hidden="true">
          →
        </span>
      </button>

      <div aria-live="polite">
        {status === "sent" && (
          <p className="form__status form__status--ok">
            Message sent — I&apos;ll respond within 24 hours.
          </p>
        )}
        {status === "error" && errorMessage && (
          <p className="form__status form__status--error">{errorMessage}</p>
        )}
      </div>
    </form>
  );
}
