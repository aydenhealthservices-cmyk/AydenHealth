import type { ReactNode } from "react";
import { isAllowedWhatsAppTarget } from "@/lib/member-action";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  target?: string;
  rel?: string;
};

export function MemberActionLink({ href, children, className, target, rel }: Props) {
  const allowedTarget = isAllowedWhatsAppTarget(href) ? href : undefined;
  return (
    <a
      href={allowedTarget}
      className={className}
      target={allowedTarget ? target : undefined}
      rel={allowedTarget ? rel : undefined}
    >
      {children}
    </a>
  );
}
