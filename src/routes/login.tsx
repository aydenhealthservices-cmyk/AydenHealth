import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth-pages";

export const Route = createFileRoute("/login")({ component: () => <AuthPage kind="login" /> });
