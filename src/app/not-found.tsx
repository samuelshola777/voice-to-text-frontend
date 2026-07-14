import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Brand } from "@/src/components/brand";

export default function NotFound() {
  return <main className="not-found-page"><Brand /><FileQuestion aria-hidden="true" /><h1>Page not found</h1><p>The page you are looking for does not exist.</p><Link href="/" className="button button-primary">Return home</Link></main>;
}
