import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth-form";
import { AuthLayout } from "@/src/components/auth-layout";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return <AuthLayout mode="login"><AuthForm mode="login" /></AuthLayout>;
}
