"use client";

import { DEFAULT_BODY, DEFAULT_SUBJECT, launchEmail, mailtoHref } from "@/lib/email";

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  subject?: string;
  body?: string;
};

/**
 * Drop-in replacement for `<a href="mailto:…">`. Keeps the mailto href
 * (right-click → copy, no-JS) but opens Gmail compose if no mail app
 * responds. Styling and children are passed straight through.
 */
export function EmailLink({ to, subject = DEFAULT_SUBJECT, body = DEFAULT_BODY, onClick, ...rest }: Props) {
  const draft = { to, subject, body };
  return (
    <a
      {...rest}
      href={mailtoHref(draft)}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        // Let modified clicks behave natively.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        launchEmail(draft);
      }}
    />
  );
}
