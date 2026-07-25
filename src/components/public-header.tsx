import Link from "next/link";
import { Brand } from "@/src/components/brand";
import { ThemeToggle } from "@/src/components/theme-toggle";

export function PublicHeader() {
  return (
    <header className="public-header">
      <Brand />
      <nav className="public-nav" aria-label="Main navigation">
        <Link href="/about" className="nav-link">How it works</Link>
        <ThemeToggle />
        <Link href="/login" className="button button-secondary">Log in</Link>
        <Link href="/notes/new" className="button button-primary">Try recording</Link>
      </nav>
    </header>
  );
}
