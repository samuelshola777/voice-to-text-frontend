import Link from "next/link";
import { Brand } from "@/src/components/brand";

export function PublicHeader() {
  return (
    <header className="public-header">
      <Brand />
      <nav className="public-nav" aria-label="Main navigation">
        <Link href="/about" className="nav-link">How it works</Link>
        <Link href="/login" className="button button-secondary">Log in</Link>
        <Link href="/register" className="button button-primary">Get started</Link>
      </nav>
    </header>
  );
}
