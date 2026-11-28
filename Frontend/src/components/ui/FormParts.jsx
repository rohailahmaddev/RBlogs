import { useState } from "react";
import { AlertIcon, CheckIcon, EyeIcon, EyeOffIcon, GoogleIcon, GithubIcon } from "./icons";

const roles = [
  { value: "reader", title: "Reader", desc: "Read and save blogs, follow authors" },
  { value: "author", title: "Author", desc: "Write and publish your own blogs" },
];


const inputBase =
  "block w-full rounded-xl border bg-white py-3 pl-11 text-sm text-slate-900 placeholder-slate-400 shadow-sm transition " +
  "focus:outline-none focus:ring-4 dark:bg-slate-900 dark:text-white dark:placeholder-slate-500";

export function Field({ id, label, icon: Icon, error, hint, right, ...props }) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
        {right}
      </div>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputBase} pr-4 ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
              : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/15 dark:border-slate-700 dark:focus:border-blue-400"
          }`}
          {...props}
        />
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500">
          <AlertIcon width={14} height={14} /> {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export function PasswordField({ id, label, icon: Icon, error, right, children, ...props }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
        {right}
      </div>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          id={id}
          type={show ? "text" : "password"}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputBase} pr-12 ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
              : "border-slate-200 focus:border-blue-500 focus:ring-blue-500/15 dark:border-slate-700 dark:focus:border-blue-400"
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Hide password" : "Show password"}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:text-slate-200"
        >
          {show ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500">
          <AlertIcon width={14} height={14} /> {error}
        </p>
      )}
      {children}
    </div>
  );
}

export function SubmitButton({ loading, children }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading && (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
          <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )}
      {children}
    </button>
  );
}

export function SocialButtons() {
  const cls =
    "flex items-center cursor-pointer justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800";
  return (
    <>
      <div className="my-6 flex items-center gap-4 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        or continue with
        <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={cls}><GoogleIcon /> Google</button>
        <button type="button" className={cls}><GithubIcon /> GitHub</button>
      </div>
    </>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
      <AlertIcon className="mt-0.5 shrink-0" width={16} height={16} />
      {message}
    </div>
  );
}

export function RoleField({ value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-200">
        I want to join as
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {roles.map((r) => {
          const active = value === r.value;
          return (
            <label
              key={r.value}
              className={`relative cursor-pointer rounded-xl border p-4 transition focus-within:ring-4 focus-within:ring-blue-500/20 ${
                active
                  ? "border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-500/10"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
              }`}
            >
              <input
                type="radio"
                name="role"
                value={r.value}
                checked={active}
                onChange={onChange}
                className="sr-only"
              />
              <span className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">{r.title}</span>
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border ${
                    active ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300 dark:border-slate-600"
                  }`}
                >
                  {active && <CheckIcon width={12} height={12} strokeWidth={3} />}
                </span>
              </span>
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{r.desc}</span>
            </label>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </fieldset>
  );
}