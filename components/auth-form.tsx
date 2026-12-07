"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession, type SessionUser } from "@/components/session-provider";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Eye, EyeOff, Lock, User } from "@/components/icons";
import type { AccountCopy } from "@/lib/account-copy";

type Mode = "login" | "register";

export function AuthForm({
  copy,
  next,
  initialMode,
}: {
  copy: AccountCopy["auth"];
  next?: string;
  initialMode: Mode;
}) {
  const router = useRouter();
  const { path } = useShop();
  const { setUser } = useSession();

  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isLogin = mode === "login";

  const switchMode = (target: Mode) => {
    setMode(target);
    setError(null);
    setShowPassword(false);
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const response = await fetch(`/api/auth/${isLogin ? "login" : "register"}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        user?: SessionUser;
        error?: string;
      };

      if (!response.ok || !data.user) {
        const code = data.error ?? "generic";
        setError(copy.errors[code as keyof typeof copy.errors] ?? copy.errors.generic);
        return;
      }

      setUser(data.user);
      const target =
        data.user.role === "ADMIN" ? path("/admin") : next ?? path("/account");
      router.push(target);
      router.refresh();
    } catch {
      setError(copy.errors.network);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="w-full">
      <div className="flex items-center gap-6 border-b border-line" role="tablist">
        {(["login", "register"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={mode === tab}
            onClick={() => switchMode(tab)}
            className={`relative -mb-px pb-3 text-[12.5px] transition-colors ${
              mode === tab ? "text-chalk" : "text-dim hover:text-mist"
            }`}
          >
            {tab === "login" ? copy.tabLogin : copy.tabRegister}
            <span
              className={`absolute inset-x-0 -bottom-px h-px transition-colors ${
                mode === tab ? "bg-signal" : "bg-transparent"
              }`}
            />
          </button>
        ))}
        <span className="ms-auto pb-3 font-display text-[9px] tracking-[0.3em] text-dim">LARA ID</span>
      </div>

      <h1 className="mt-7 font-display text-[26px] leading-tight">
        {isLogin ? copy.loginTitle : copy.registerTitle}
      </h1>
      <p className="mt-2.5 text-[12.5px] leading-[1.9] text-mist">
        {isLogin ? copy.loginLead : copy.registerLead}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-4" noValidate={false}>
        {!isLogin && (
          <label className="block">
            <span className="eyebrow">{copy.name}</span>
            <span className="relative mt-2 block">
              <User className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" />
              <input
                required
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                className="field ps-10"
                maxLength={60}
              />
            </span>
          </label>
        )}

        <label className="block">
          <span className="eyebrow">{copy.email}</span>
          <input
            required
            type="email"
            dir="ltr"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={copy.emailPlaceholder}
            className="field mt-2 text-start"
            maxLength={160}
          />
        </label>

        <label className="block">
          <span className="eyebrow">{copy.password}</span>
          <span className="relative mt-2 block">
            <input
              required
              type={showPassword ? "text" : "password"}
              dir={password ? "ltr" : "rtl"}
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={copy.passwordPlaceholder}
              className="field pr-11 text-start"
              minLength={isLogin ? 1 : 8}
              maxLength={72}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? copy.hidePassword : copy.showPassword}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-1 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-dim transition-colors hover:text-chalk"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </span>
          {!isLogin && (
            <span className="mt-1.5 block text-[10px] leading-relaxed text-dim">
              {copy.passwordPlaceholder}
            </span>
          )}
        </label>

        {error && (
          <p
            role="alert"
            className="border-s-2 border-signal bg-signal-soft px-3 py-2 text-[11.5px] leading-relaxed text-signal"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary mt-1 h-11 w-full disabled:opacity-60"
        >
          {pending ? copy.submitting : isLogin ? copy.submitLogin : copy.submitRegister}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </button>
      </form>

      <div className="mt-6 flex items-center gap-3 text-[10px] text-dim">
        <span className="h-px flex-1 bg-line-soft" />
        {copy.or}
        <span className="h-px flex-1 bg-line-soft" />
      </div>

      <Link
        href={path("/collections/all")}
        className="mt-4 flex h-11 w-full items-center justify-center gap-2 border border-line text-[12px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
      >
        {copy.guest}
        <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
      </Link>

      <p className="mt-6 flex items-start gap-2 border-t border-line-soft pt-5 text-[10.5px] leading-[1.9] text-dim">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
        {copy.securityNote}
      </p>
      <p className="mt-3 text-[10.5px] leading-[1.9] text-dim">{copy.adminHint}</p>
    </div>
  );
}
