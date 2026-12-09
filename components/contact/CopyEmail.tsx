"use client";

import { useState } from "react";
import { copyText, launchEmail } from "@/lib/email";

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(email)) {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } else {
          launchEmail({ to: email });
        }
      }}
      className="link-underline mt-4 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted transition-colors hover:text-coral"
      aria-live="polite"
    >
      {copied ? "Email copied ✓" : "Copy email address"}
    </button>
  );
}
