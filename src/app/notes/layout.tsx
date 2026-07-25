import type { ReactNode } from "react";
import { AppShell } from "@/src/components/app-shell";

export default function NotesLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

