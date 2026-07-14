import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/src/components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VoxNote — Turn your voice into useful notes",
    template: "%s | VoxNote",
  },
  description: "Record or upload voice notes, convert them into text, and keep every important idea in one place.",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
