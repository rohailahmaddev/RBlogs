import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "./PageHeader";
// import { sendContactMessage } from "../services/contactService";
import { validateContactForm, CONTACT_LIMITS } from "../../utility/ValidateContact";

/* ------------------------------------------------------------------ */
/*  Content – edit these                                               */
/* ------------------------------------------------------------------ */
const CONTACT_EMAIL = "hello@rblogs.com"; // <- replace with your real address

const SUBJECTS = ["General question", "Become a publisher", "Report a problem", "Partnership or press"];

const FAQ = [
  {
    q: "How do I become a publisher?",
    a: "Create an account and choose “Publisher” when you register. You will get a dashboard where you can write, save drafts and publish your own posts.",
  },
  {
    q: "How do I stop getting emails from a publisher?",
    a: "Every email has an unsubscribe link at the bottom. One click and you will stop hearing from that publisher, and nobody else's emails are affected.",
  },
  {
    q: "Can I edit or delete my post after publishing?",
    a: "Yes. Publishers can edit or delete their own posts at any time from their dashboard.",
  },
  {
    q: "I found a problem with a post.",
    a: "Use the form on this page and choose “Report a problem”. Include the link to the post and tell us what is wrong.",
  },
];

const INITIAL = { name: "", email: "", subject: "", message: "", website: "" }; // `website` = spam trap
const FIELD_ORDER = ["name", "email", "subject", "message"];

const inputClass = (hasError) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 shadow-sm outline-none transition
   focus:ring-4 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 ${
     hasError
       ? "border-red-400 focus:border-red-500 focus:ring-red-500/15 dark:border-red-500/70"
       : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/15 dark:border-slate-700 dark:focus:border-blue-400"
   }`;

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
        {hint}
      </div>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-medium text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function InfoCard({ icon, title, children }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={icon} />
        </svg>
      </span>
      <div>
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
        <div className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
      </div>
    </div>
  );
}

export default function ContactComp() {
  const [values, setValues] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | loading | success
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    document.title = "Contact | RBlogs";
  }, []);

  const focusField = (name) => document.getElementById(`contact-${name}`)?.focus();

  const change = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (status === "loading") return;

    const found = validateContactForm(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusField(FIELD_ORDER.find((f) => found[f]));
      return;
    }

    // Bots fill hidden fields; people never see this one. Pretend it worked.
    if (values.website) {
      setStatus("success");
      return;
    }

    setErrors({});
    setServerError("");
    setStatus("loading");

    try {
      await sendContactMessage(values);
      setStatus("success");
      setValues(INITIAL);
    } catch (error) {
      setStatus("idle");
      const fieldErrors = error?.errors?.fieldErrors;
      if (fieldErrors && Object.keys(fieldErrors).length > 0) {
        // show the server's message under each field
        const mapped = Object.fromEntries(Object.entries(fieldErrors).map(([k, msgs]) => [k, msgs[0]]));
        setErrors(mapped);
        focusField(FIELD_ORDER.find((f) => mapped[f]));
      } else {
        setServerError(error?.message || "Something went wrong. Please try again.");
      }
    }
  }

  const remaining = CONTACT_LIMITS.messageMax - values.message.length;

  return (
    <>
      <PageHeader
        title="Get in touch."
        intro="A question, an idea, a problem with a post, or you would like to write for RBlogs? Send us a message and we will get back to you."
      />

      <section className="bg-slate-50 py-14 dark:bg-slate-950 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          {/* Side info */}
          <aside className="space-y-4 lg:col-span-5">
            <InfoCard title="Email us" icon="M4 6h16v12H4zM4 7l8 6 8-6">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {CONTACT_EMAIL}
              </a>
              <p className="mt-1">We read every message and reply as soon as we can.</p>
            </InfoCard>

            <InfoCard title="Want to write for us?" icon="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z">
              <p>
                Register as a publisher and start posting from your own dashboard.{" "}
                <Link to="/register" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
                  Create an account
                </Link>
              </p>
            </InfoCard>

            <InfoCard title="Looking for answers?" icon="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.5-3 4M12 17.5h.01">
              <p>Common questions are answered further down this page.</p>
            </InfoCard>
          </aside>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-blue-900/5 dark:border-slate-800 dark:bg-slate-900 sm:p-9">
              <div aria-live="polite">
                {status === "success" ? (
                  <div className="py-10 text-center">
                    <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <h2 className="mt-5 font-['Newsreader',serif] text-2xl font-semibold text-slate-900 dark:text-white">
                      Message sent
                    </h2>
                    <p className="mx-auto mt-2 max-w-sm text-slate-600 dark:text-slate-300">
                      Thank you for writing to us. We will reply to the email address you gave.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="mt-6 rounded-full border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-blue-500 hover:text-blue-600 dark:border-slate-600 dark:text-white dark:hover:border-blue-400 dark:hover:text-blue-400"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5">
                    <h2 className="font-['Newsreader',serif] text-2xl font-semibold text-slate-900 dark:text-white">
                      Send us a message
                    </h2>

                    {serverError && (
                      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
                        {serverError}
                      </p>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field id="contact-name" label="Name" error={errors.name}>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={change("name")}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "contact-name-error" : undefined}
                          className={inputClass(errors.name)}
                          placeholder="Your name"
                        />
                      </Field>
                      <Field id="contact-email" label="Email" error={errors.email}>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          inputMode="email"
                          value={values.email}
                          onChange={change("email")}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? "contact-email-error" : undefined}
                          className={inputClass(errors.email)}
                          placeholder="you@example.com"
                        />
                      </Field>
                    </div>

                    <Field id="contact-subject" label="Subject" error={errors.subject}>
                      <select
                        id="contact-subject"
                        value={values.subject}
                        onChange={change("subject")}
                        aria-invalid={Boolean(errors.subject)}
                        aria-describedby={errors.subject ? "contact-subject-error" : undefined}
                        className={`${inputClass(errors.subject)} cursor-pointer`}
                      >
                        <option value="">Choose a subject…</option>
                        {SUBJECTS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field
                      id="contact-message"
                      label="Message"
                      error={errors.message}
                      hint={
                        <span className={`text-xs ${remaining < 0 ? "text-red-600 dark:text-red-400" : "text-slate-400"}`}>
                          {values.message.length}/{CONTACT_LIMITS.messageMax}
                        </span>
                      }
                    >
                      <textarea
                        id="contact-message"
                        rows={6}
                        value={values.message}
                        onChange={change("message")}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={errors.message ? "contact-message-error" : undefined}
                        className={`${inputClass(errors.message)} resize-y`}
                        placeholder="How can we help?"
                      />
                    </Field>

                    {/* Spam trap: hidden from people and screen readers */}
                    <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                      <label htmlFor="contact-website">Leave this field empty</label>
                      <input
                        id="contact-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={values.website}
                        onChange={change("website")}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition
                        hover:bg-blue-700 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70
                        focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 sm:w-auto"
                    >
                      {status === "loading" ? (
                        <>
                          <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="4" />
                            <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                          </svg>
                          Sending…
                        </>
                      ) : (
                        "Send message"
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ: native <details>, so it works without JavaScript and is keyboard friendly */}
      <section aria-labelledby="faq-heading" className="bg-white py-16 dark:bg-slate-900 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2
            id="faq-heading"
            className="font-['Newsreader',serif] text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            Common questions
          </h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg text-left text-lg font-medium text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-white [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 group-open:rotate-180"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}