import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "@/components/member-pages";

export const Route = createFileRoute("/account")({ component: AccountPage });
