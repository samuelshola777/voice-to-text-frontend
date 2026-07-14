import type { ReactNode } from "react";
import { Brand } from "@/src/components/brand";

export function AuthLayout({ children, mode }: { children: ReactNode; mode: "register" | "login" }) {
  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Brand />
        <div>
          <h2>{mode === "register" ? <>Ideas move fast.<br />Capture them by voice.</> : "Your notes are waiting."}</h2>
          <p>{mode === "register" ? "Create an account and turn every important recording into a note you can keep." : "Continue reading, editing and listening exactly where you left off."}</p>
        </div>
        <small>Voice notes made useful.</small>
      </aside>
      <section className="auth-content"><div className="auth-mobile-brand"><Brand /></div>{children}</section>
    </main>
  );
}
