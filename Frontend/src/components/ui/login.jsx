import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import { Field, PasswordField, SubmitButton, SocialButtons, FormError } from "./FormParts";
import { MailIcon, LockIcon } from "./icons";
import { useSearchParams } from "react-router-dom";
import {toast} from "sonner";
import { loginUser } from "../../api/blogServices";
import { useEffect, useState } from "react";


export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", remember: true });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [params] = useSearchParams();

  useEffect(() => {
    const v = params.get("verified");
    if (v === "true") toast.success("Email verified! You can log in now.");
    if (v === "false") toast.error("Verification link is invalid or expired.");
  }, [params]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    setErrors((er) => ({ ...er, [name]: undefined }));
  };

  const validate = () => {
    const er = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Enter a valid email address.";
    if (!form.password) er.password = "Enter your password.";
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
      // TODO: point this at your Express route
      // const res = await fetch("/api/auth/login", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   credentials: "include",
      //   body: JSON.stringify({ email: form.email, password: form.password, remember: form.remember }),
      // });
      const res = await loginUser(form)
      console.log(res)
      // const data = await res.json().catch(() => ({}));
      // if (!res?.ok) throw new Error(data?.message || "Email or password is incorrect.");
      // store token / user in your auth context here
      navigate("/");
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your posts and keep writing."
      footer={
        <>
          New to RBlogs?{" "}
          <Link to="/register" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {/* <FormError message={serverError} /> */}

        <Field
          id="email" name="email" type="email" label="Email" icon={MailIcon}
          placeholder="you@example.com" autoComplete="email"
          value={form.email} onChange={onChange} error={errors.email}
        />

        <PasswordField
          id="password" name="password" label="Password" icon={LockIcon}
          placeholder="Enter your password" autoComplete="current-password"
          value={form.password} onChange={onChange} error={errors.password}
          right={
            <Link to="/forgot-password" className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400">
              Forgot password?
            </Link>
          }
        />

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300">
          <input
            type="checkbox" name="remember" checked={form.remember} onChange={onChange}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-900"
          />
          Keep me logged in
        </label>

        <SubmitButton loading={loading}>{loading ? "Logging in…" : "Log in"}</SubmitButton>
      </form>

      <SocialButtons />
    </AuthLayout>
  );
}