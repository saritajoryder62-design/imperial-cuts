"use client";

import { useActionState, useState } from "react";
import { signIn } from "@/app/admin/login/actions";
import type { LoginState } from "@/lib/admin/schema";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(signIn, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error && (
        <p id="login-error" role="alert" className="rounded-xl border border-danger/50 p-3.5 text-sm text-danger">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          aria-describedby={state.error ? "login-error" : undefined}
          className="field"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-describedby={state.error ? "login-error" : undefined}
            className="field pr-20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-pressed={showPassword}
            aria-controls="password"
            className="absolute inset-y-0 right-1.5 my-auto h-10 rounded-lg px-3 text-[13px] font-semibold tracking-[0.06em] text-gold uppercase hover:text-gold-hover"
          >
            {showPassword ? "Hide" : "Show"}
            <span className="sr-only"> password</span>
          </button>
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn btn-primary mt-2 min-h-12 w-full text-[15px]">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
