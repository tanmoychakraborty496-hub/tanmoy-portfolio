"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
      className="link-underline mt-4 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral"
      aria-live="polite"
    >
      {copied ? "Email copied ✓" : "Copy email address"}
    </button>
  );
}
