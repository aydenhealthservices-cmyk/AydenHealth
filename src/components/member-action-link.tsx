import type { ReactNode } from "react";
import { useAuth } from "@/contexts/use-auth";
import { isAllowedWhatsAppTarget } from "@/lib/member-action";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  target?: string;
  rel?: string;
};

export function MemberActionLink({ href, children, className, target, rel }: Props) {
  const { user } = useAuth();
  const allowedTarget = isAllowedWhatsAppTarget(href) ? href : undefined;
  const destination =
    user && allowedTarget
      ? allowedTarget
      : `/login${allowedTarget ? `?next=${encodeURIComponent(allowedTarget)}` : ""}`;
  return (
    <a
      href={destination}
      className={className}
      target={user && allowedTarget ? target : undefined}
      rel={user && allowedTarget ? rel : undefined}
    >
      {children}
    </a>
  );
}
