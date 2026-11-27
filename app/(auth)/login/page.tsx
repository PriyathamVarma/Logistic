"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useUser } from "@/shared/context/UserContext";
import { BrandMark } from "@/shared/components/layouts/AppShellLayout";
import { inputCls, labelCls, primaryBtnCls } from "@/shared/lib/styles";
import { cx } from "@/shared/lib/utils";

const MODULES = ["Vehicles", "Tonnage", "Diesel", "Payments"];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capsLock, setCapsLock] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      const payload = await res.json();

      if (!res.ok || !payload.success) {
        setError(payload.message || "Incorrect email or password.");
        return;
      }

      login({
        id: payload.data.id,
        name: payload.data.name,
        email: payload.data.email,
        role: payload.data.role,
      });
      toast.success(payload.message || "Welcome back!");
      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const appName = process.env.NEXT_PUBLIC_APP_NAME || "SeaWay Logistics";

  return (
    <div className="flex min-h-screen flex-wrap bg-background">
      <section className="relative flex min-h-[320px] flex-[1_1_480px] flex-col justify-between gap-10 overflow-hidden bg-sidebar p-8 text-white sm:p-14">
        <div className="relative flex items-center gap-3">
          <BrandMark size="lg" />
          <span className="font-display text-xl font-bold">{appName}</span>
        </div>

        <div className="relative max-w-[520px]">
          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-[52px]">
            Every truck, trip and rupee <span className="text-brand-500">in one place.</span>
          </h1>
          <p className="mt-5 text-base leading-relaxed text-sidebar-foreground sm:text-[17px]">
            Track vehicles, tonnage, diesel and owner payments for the whole fleet.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-3">
          {MODULES.map((m) => (
            <span
              key={m}
              className="inline-flex h-9 items-center rounded-full bg-sidebar-raised px-3.5 text-[13px] font-semibold text-brand-300"
            >
              {m}
            </span>
          ))}
        </div>

        <svg
          aria-hidden="true"
          width="520"
          height="520"
          viewBox="0 0 520 520"
          className="pointer-events-none absolute -right-36 top-28 hidden opacity-90 md:block"
        >
          <circle cx="260" cy="260" r="250" fill="none" stroke="#292524" strokeWidth="2" />
          <circle cx="260" cy="260" r="180" fill="none" stroke="#292524" strokeWidth="2" />
          <circle cx="260" cy="260" r="110" fill="none" stroke="#7c2d12" strokeWidth="2" />
          <path d="M40 260 Q 260 120 480 260" fill="none" stroke="#ea580c" strokeWidth="3" strokeDasharray="10 10" />
          <circle cx="40" cy="260" r="8" fill="#f97316" />
          <circle cx="480" cy="260" r="8" fill="#f97316" />
        </svg>
      </section>

      <section className="flex flex-[1_1_480px] items-center justify-center px-6 py-12">
        <form onSubmit={handleSubmit} className="flex w-full max-w-[400px] flex-col gap-5" noValidate={false}>
          <div>
            <h2 className="font-display text-[30px] font-bold tracking-tight text-foreground-heading">
              Welcome back
            </h2>
            <p className="mt-2 text-[15px] text-foreground-body">Sign in with your staff account.</p>
          </div>

          <div>
            <label htmlFor="email" className={labelCls}>
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              className={cx(inputCls, "min-h-12 text-[15px]")}
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label htmlFor="password" className={labelCls}>
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                onKeyUp={(e) => setCapsLock(e.getModifierState("CapsLock"))}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "login-error" : undefined}
                className={cx(
                  inputCls,
                  "min-h-12 pr-12 text-[15px]",
                  error && "border-status-danger focus:border-status-danger focus:ring-red-100",
                )}
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute inset-y-0.5 right-0.5 flex w-11 items-center justify-center rounded-r-[10px] text-foreground-body hover:text-primary"
                aria-label={showPassword ? "Hide password" : "Show password"}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {error && (
              <p id="login-error" role="alert" className="mt-2 flex items-center gap-1.5 text-[13px] text-status-danger">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
            {capsLock && <p className="mt-1.5 text-[13px] text-status-warning">Caps Lock is on</p>}
          </div>

          <button type="submit" disabled={loading} className={cx(primaryBtnCls, "min-h-12 w-full text-[15px]")}>
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>

          <p className="rounded-xl bg-brand-50 px-4 py-3.5 text-[13px] leading-relaxed text-brand-900">
            Private staff dashboard. Forgot your password or need an account? Ask your admin.
          </p>
        </form>
      </section>
    </div>
  );
}
