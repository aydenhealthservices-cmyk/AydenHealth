import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth-pages";

export const Route = createFileRoute("/register")({
  component: () => <AuthPage kind="register" />,
});
