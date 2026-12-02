import { useEffect } from "react";
import { Link } from "react-router-dom";
import PageHeader from "./PageHeader";

/* ------------------------------------------------------------------ */
/*  Content – edit these so the page tells YOUR story                  */
/* ------------------------------------------------------------------ */
const STORY = [
  "Most blogging tools make you choose: run your own website, or hand your writing to a feed built for clicks. RBlogs sits in between: a clean, fast place to publish and a calm place to read.",
  "Publishers get a dashboard with their own posts and nothing else to manage. Readers get posts without the noise, and can follow the writers they like.",
  "We keep the design quiet on purpose, so the writing stays in front.",
];

const VALUES = [
  {
    title: "Clarity first",
    text: "Plain layouts, readable type and no clutter. A good post should be easy to read and easy to find.",
    icon: "M4 6h16M4 12h10M4 18h6", // three lines, like the logo
  },
  {
    title: "Open to everyone",
    text: "Anyone can read. Anyone who wants to write can register as a publisher and start sharing.",
    icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  },
  {
    title: "Respect for readers",
    text: "You only get emails from the publishers you follow, and every email has a one-click unsubscribe.",
    icon: "M4 6h16v12H4zM4 7l8 6 8-6",
  },
];

const ROLES = [
  {
    title: "For readers",
    intro: "Read as much as you like. An account lets you do a little more.",
    points: [
      "Browse and search every published post",
      "Follow the publishers you enjoy",
      "Get an email only when they publish something new",
      "Comment on posts and save them for later",
    ],
    cta: { label: "Start reading", to: "/blogs" },
  },
  {
    title: "For publishers",
    intro: "Write in a simple editor and manage your own posts from one place.",
    points: [
      "Register as a publisher in a minute",
      "Write with a rich-text editor and add a cover image",
      "Save drafts and publish when you are ready",
      "Your followers are emailed when you publish",
    ],
    cta: { label: "Become a publisher", to: "/register" },
  },
];

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export default function AboutComp() {
  useEffect(() => {
    document.title = "About | RBlogs";
  }, []);

  return (
    <>
      <PageHeader
        title="Writing worth your time, from people who build things."
        intro="RBlogs is an open home for clear, honest writing on web development, design and the craft of building. Anyone can read. Anyone who wants to can publish."
      />

      {/* Story */}
      <section className="bg-slate-50 py-16 dark:bg-slate-950 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
          <h2 className="font-['Newsreader',serif] text-3xl font-semibold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-4xl lg:col-span-5">
            Good writing shouldn't be hard to publish, or hard to find.
          </h2>
          <div className="space-y-5 text-lg leading-8 text-slate-700 dark:text-slate-300 lg:col-span-7">
            {STORY.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section aria-labelledby="values-heading" className="bg-white py-16 dark:bg-slate-900 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="values-heading"
            className="font-['Newsreader',serif] text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            What we care about
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3 lg:gap-8">
            {VALUES.map((v) => (
              <article
                key={v.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <Icon path={v.icon} />
                </span>
                <h3 className="mt-5 font-['Newsreader',serif] text-xl font-semibold text-slate-900 dark:text-white">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{v.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section aria-labelledby="how-heading" className="bg-slate-50 py-16 dark:bg-slate-950 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2
            id="how-heading"
            className="font-['Newsreader',serif] text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-4xl"
          >
            How RBlogs works
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {ROLES.map((role) => (
              <article
                key={role.title}
                className="flex flex-col rounded-3xl border border-slate-200 bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-9"
              >
                <h3 className="font-['Newsreader',serif] text-2xl font-semibold text-slate-900 dark:text-white">{role.title}</h3>
                <p className="mt-2 text-slate-600 dark:text-slate-300">{role.intro}</p>
                <ul className="mt-6 space-y-3">
                  {role.points.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-slate-700 dark:text-slate-200">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
                        <Check />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  to={role.cta.to}
                  className="mt-8 inline-flex w-fit items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-700 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 lg:mt-auto"
                >
                  {role.cta.label}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing call to action, same blue card as the newsletter */}
      <section className="bg-slate-50 pb-16 dark:bg-slate-950 sm:pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-blue-600 px-6 py-12 shadow-2xl shadow-blue-900/20 dark:bg-blue-700 sm:px-12 sm:py-16">
            <img
              src="/logo-mark.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-16 w-[26rem] max-w-none select-none brightness-0 invert opacity-[0.08] sm:w-[32rem]"
            />
            <div className="relative max-w-2xl">
              <h2 className="font-['Newsreader',serif] text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                Questions, ideas, or want to write for us?
              </h2>
              <p className="mt-4 text-lg text-blue-100">We read every message.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center rounded-full bg-white px-7 py-3.5 text-base font-semibold text-blue-700 transition hover:bg-blue-50 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-600"
                >
                  Contact us
                </Link>
                <Link
                  to="/blogs"
                  className="inline-flex items-center justify-center rounded-full border border-white/40 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-blue-600"
                >
                  Browse posts
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}