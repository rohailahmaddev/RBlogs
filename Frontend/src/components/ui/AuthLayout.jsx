import { Link } from "react-router-dom";
// import  Logo  from "./RLogo";
import { ArrowLeftIcon, CheckIcon } from "./icons";

const points = [
  "Draft, edit and publish from one dashboard",
  "Organise posts with categories and tags",
  "Grow a readership with a built-in newsletter",
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen bg-white dark:bg-slate-950 lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel — always navy, matches hero */}
      <aside className="relative hidden overflow-hidden bg-[#0b1a3a] p-12 pt-0 text-white lg:flex lg:flex-col gap-20 lg:justify-start">
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-[28rem] w-[28rem] rounded-full bg-sky-500/20 blur-3xl" />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        <div className="relative">
          {/* <Logo onDark /> */}
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Your words deserve a proper home.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-blue-100/80">
            RBlogs gives writers a calm place to create, publish and be read.
          </p>

          <ul className="mt-8 space-y-3.5">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3 text-sm text-blue-50/90">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blue-500/25 text-blue-300">
                  <CheckIcon width={13} height={13} strokeWidth={2.5} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Editor preview card — echoes the logo's pen and text lines */}
        <div className="relative max-w-sm rotate-[-2deg] rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-auto rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-medium text-blue-200">
              Draft saved
            </span>
          </div>
          <div className="mt-4 h-3.5 w-3/4 rounded bg-white/70" />
          <div className="mt-4 space-y-2">
            <div className="h-2 w-full rounded bg-white/25" />
            <div className="h-2 w-11/12 rounded bg-white/25" />
            <div className="h-2 w-2/3 rounded bg-white/25" />
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-blue-300">
            <span className="h-4 w-px animate-pulse bg-blue-400" />
          </div>
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            {/* <Logo /> */}
          </div>
          <Link
            to="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-500 transition hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:text-blue-400"
          >
            <ArrowLeftIcon width={16} height={16} /> Back to home
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">{footer}</p>
        </div>
      </main>
    </div>
  );
}