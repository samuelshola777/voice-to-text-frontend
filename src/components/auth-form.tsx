"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useAuth } from "@/src/components/auth-provider";
import { getErrorMessage } from "@/src/lib/api";
import { InlineAlert, Spinner } from "@/src/components/ui";

export function AuthForm({ mode }: { mode: "register" | "login" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { register, login } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (isRegister && /\s/.test(username)) {
      setError("Username must not contain spaces.");
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register({ username: username.trim(), email: email.trim(), password });
        router.replace("/notes");
      } else {
        const loggedUser = await login({ email: email.trim(), password });
        if (loggedUser?.role === "ROLE_ADMIN") {
          router.replace("/admin");
        } else {
          router.replace("/notes");
        }
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      <div className="auth-heading">
        <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
        <p>{isRegister ? "Three details and you are ready to record." : "Log in to continue to your voice-note library."}</p>
      </div>
      {error && <InlineAlert>{error}</InlineAlert>}
      {isRegister && (
        <label className="field-label">Username
          <input className="input" value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={40} pattern="^\S+$" title="Username must not contain spaces." autoComplete="username" placeholder="Your name" required />
        </label>
      )}
      <label className="field-label">Email address
        <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" required />
      </label>
      <label className="field-label">Password
        <span className="password-field">
          <input className="input" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={isRegister ? 8 : undefined} maxLength={72} autoComplete={isRegister ? "new-password" : "current-password"} placeholder={isRegister ? "At least 8 characters" : "Your password"} required />
          <button type="button" className="password-toggle" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</button>
        </span>
      </label>
      <button type="submit" className="button button-primary button-large full-button" disabled={submitting}>
        {submitting && <Spinner size="small" />}{submitting ? (isRegister ? "Creating account…" : "Logging in…") : (isRegister ? "Create account" : "Log in")}
      </button>
      <p className="auth-switch">{isRegister ? "Already have an account?" : "New to VoxNote?"} <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Log in" : "Create an account"}</Link></p>
    </form>
  );
}
