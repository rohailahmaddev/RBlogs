import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { Field, PasswordField, SubmitButton, SocialButtons, FormError, RoleField } from "./FormParts";
import { MailIcon, LockIcon, UserIcon, AtIcon, AlertIcon } from "./icons";
import { registerUser } from "../../api/blogServices";


const strengthLabels = ["Too short", "Weak", "Fair", "Good", "Strong"];
const strengthColors = ["bg-slate-300 dark:bg-slate-700", "bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"];

function scorePassword(pw) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return pw.length < 8 ? Math.min(s, 1) : s;
}

export default function RegisterComp() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: "",  role: "reader", terms: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const score = useMemo(() => scorePassword(form.password), [form.password]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = "Enter your full name.";
    if (!/^[a-z0-9_]{3,20}$/i.test(form.username)) er.username = "3–20 characters: letters, numbers or underscores.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email address.";
    if (form.password.length < 8) er.password = "Use at least 8 characters.";
    if (form.confirm !== form.password) er.confirm = "Passwords don’t match.";
    if (!form.terms) er.terms = "Accept the terms to create your account.";
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    setLoading(true);
    try {
      const res = await registerUser(form);
      // if (!res?.ok) throw new Error(data.message || "Could not create your account. Try again.");
      navigate("/login");
    } catch (err) {
      console.log(err)
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start writing and publishing in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {/* <FormError message={serverError} /> */}

        <div className="grid gap-5 sm:grid-cols-1">
          <RoleField value={form.role} onChange={onChange} error={errors.role} />
          <Field
            id="name" name="name" label="Full name" icon={UserIcon}
            placeholder="Rohail Ahmed" autoComplete="name"
            value={form.name} onChange={onChange} error={errors.name}
          />
          {/* <Field
            id="username" name="username" label="Username" icon={AtIcon}
            placeholder="rohail" autoComplete="username"
            value={form.username} onChange={onChange} error={errors.username}
          /> */}
        </div>

        <Field
          id="email" name="email" type="email" label="Email" icon={MailIcon}
          placeholder="you@example.com" autoComplete="email"
          value={form.email} onChange={onChange} error={errors.email}
        />

        <PasswordField
          id="password" name="password" label="Password" icon={LockIcon}
          placeholder="At least 8 characters" autoComplete="new-password"
          value={form.password} onChange={onChange} error={errors.password}
        >
          {form.password && (
            <div className="mt-2.5" aria-live="polite">
              <div className="flex gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full transition-colors ${
                      i <= score ? strengthColors[score] : "bg-slate-200 dark:bg-slate-800"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Password strength: <span className="font-medium">{strengthLabels[score]}</span>
              </p>
            </div>
          )}
        </PasswordField>

        <PasswordField
          id="confirm" name="confirm" label="Confirm password" icon={LockIcon}
          placeholder="Re-enter your password" autoComplete="new-password"
          value={form.confirm} onChange={onChange} error={errors.confirm}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox" name="terms" checked={form.terms} onChange={onChange}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900"
            />
            <span>
              I agree to the{" "}
              <Link to="/terms" className="font-medium text-blue-600 hover:underline dark:text-blue-400">Terms</Link>{" "}
              and{" "}
              <Link to="/privacy" className="font-medium text-blue-600 hover:underline dark:text-blue-400">Privacy Policy</Link>.
            </span>
          </label>
          {errors.terms && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-500">
              <AlertIcon width={14} height={14} /> {errors.terms}
            </p>
          )}
        </div>

        <SubmitButton loading={loading}>{loading ? "Creating account…" : "Create account"}</SubmitButton>
      </form>

      <SocialButtons />
    </AuthLayout>
  );
}