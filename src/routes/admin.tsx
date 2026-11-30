import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/member-pages";

export const Route = createFileRoute("/admin")({ component: AdminPage });
