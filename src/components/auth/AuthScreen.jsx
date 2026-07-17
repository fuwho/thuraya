import { useState } from "react";
import { Languages, Loader2, LogIn, UserPlus } from "lucide-react";
import { useLang } from "../../i18n/LanguageContext";
import { useAuth } from "../../auth/AuthContext";
import { ThurayaMark } from "../layout/Navbar";

export default function AuthScreen() {
  const { t, lang, setLang } = useLang();
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await (isSignup ? signup : login)(email.trim(), password);
    } catch (err) {
      setError(err?.message || "Something went wrong");
      setBusy(false);
    }
  };

  const field =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-star-400 focus:bg-white";

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-star-400/10 blur-3xl" />
        <div className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <ThurayaMark className="h-12 w-12" />
          <h1 className="mt-3 text-2xl font-extrabold tracking-wide text-slate-900">{t("brand")}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isSignup ? t("auth.subtitleSignup") : t("auth.subtitleLogin")}
          </p>
        </div>

        <form onSubmit={submit} className="panel space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">{t("auth.email")}</label>
            <input
              type="email"
              autoComplete="email"
              required
              className={field}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">{t("auth.password")}</label>
            <input
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              className={field}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-star-400 py-2.5 text-sm font-bold text-night-950 transition-colors hover:bg-star-300 disabled:opacity-50"
          >
            {busy ? <Loader2 size={16} className="animate-spin" /> : isSignup ? <UserPlus size={16} /> : <LogIn size={16} />}
            {isSignup ? t("auth.signUp") : t("auth.signIn")}
          </button>

          <p className="text-center text-xs text-slate-500">
            {isSignup ? t("auth.haveAccount") : t("auth.noAccount")}{" "}
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? "login" : "signup");
                setError("");
              }}
              className="font-semibold text-amber-600 hover:underline"
            >
              {isSignup ? t("auth.signIn") : t("auth.createAccount")}
            </button>
          </p>
        </form>

        <div className="mt-4 flex justify-center">
          <button
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="chip border-slate-200 bg-slate-100 text-slate-600 hover:text-amber-600"
          >
            <Languages size={13} />
            {t("langToggle")}
          </button>
        </div>
      </div>
    </div>
  );
}
