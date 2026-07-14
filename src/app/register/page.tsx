import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth-form";
import { AuthLayout } from "@/src/components/auth-layout";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return <AuthLayout mode="register"><AuthForm mode="register" /></AuthLayout>;
}
