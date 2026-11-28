import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../../api/apiClient";


export default function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading"); // loading | success | error
  const called = useRef(false);

  useEffect(() => {
    // React StrictMode runs effects twice in dev; the token is single-use
    if (called.current) return;
    called.current = true;
    api.get(`/users/verify-email/${encodeURIComponent(token)}`,
        {
        headers: {
          "Content-Type": "application/json",
        },
        withCredentials: true,
      }
    )
      .then(() => {
        setStatus("success");
        setTimeout(() => navigate("/login"), 3000);
      })
      .catch(() => setStatus("error"));
  }, [token, navigate]);

  return (
    <div className="grid min-h-screen place-items-center bg-white px-6 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {status === "loading" && (
          <p className="text-slate-600 dark:text-slate-300">Verifying your email…</p>
        )}
        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Email verified</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Taking you to the login page…
            </p>
            <Link to="/login" className="mt-6 inline-block font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Log in now
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Link invalid or expired</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Request a new verification email and try again.
            </p>
            <Link to="/login" className="mt-6 inline-block font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Back to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}