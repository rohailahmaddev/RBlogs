/** Shared top section for inner pages (About, Contact...). Same look as the hero. */
export default function PageHeader({ title, intro, children }) {
  return (
    <section className="relative overflow-hidden bg-white dark:bg-slate-900">
      <img
        src="/logo-mark.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-10 w-[30rem] max-w-none select-none opacity-[0.07] dark:opacity-[0.12] lg:-right-6 lg:top-0 lg:w-[36rem]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <h1 className="max-w-3xl font-['Newsreader',serif] text-4xl font-semibold leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {intro && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">{intro}</p>
        )}
        {children}
      </div>
    </section>
  );
}