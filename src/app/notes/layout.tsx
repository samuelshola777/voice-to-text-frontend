import type { ReactNode } from "react";
import { AppShell } from "@/src/components/app-shell";
import { ProtectedRoute } from "@/src/components/protected-route";

export default function NotesLayout({ children }: { children: ReactNode }) {
  return <ProtectedRoute><AppShell>{children}</AppShell></ProtectedRoute>;
}
