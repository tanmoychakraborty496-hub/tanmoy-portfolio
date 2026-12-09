/**
 * Contact form model — shared by the client form (instant feedback)
 * and the server action (authoritative validation).
 * Edit the option lists here.
 */

export const projectTypes = [
  "Brand identity",
  "Social media & campaigns",
  "Motion graphics & video",
  "Website / UI design",
  "Full-time role",
  "Collaboration",
  "Something else",
] as const;

/** Edit these ranges to match how you price work. */
export const budgets = [
  "Under ₹25k",
  "₹25k – ₹75k",
  "₹75k – ₹2L",
  "₹2L+",
  "Not sure yet",
] as const;

export const LIMITS = { name: 80, email: 120, company: 100, details: 2000, detailsMin: 20 };

export type ContactValues = {
  name: string;
  email: string;
  company: string;
  projectType: string;
  budget: string;
  details: string;
};

export type FieldErrors = Partial<Record<keyof ContactValues, string>>;

export type ContactErrorReason = "not-configured" | "send-failed" | "too-fast";

export type ContactState =
  | { status: "idle"; values?: ContactValues }
  | { status: "invalid"; errors: FieldErrors; values: ContactValues }
  | { status: "success" }
  | {
      status: "error";
      /**
       * "not-configured" = email provider key missing on the server,
       * "send-failed"    = provider/network error,
       * "too-fast"       = submitted faster than a person can fill the form.
       */
      reason: ContactErrorReason;
      values: ContactValues;
    };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function readValues(fd: FormData): ContactValues {
  const s = (k: string) => String(fd.get(k) ?? "").trim();
  return {
    name: s("name"),
    email: s("email"),
    company: s("company"),
    projectType: s("projectType"),
    budget: s("budget"),
    details: s("details"),
  };
}

export function validateField(field: keyof ContactValues, v: ContactValues): string | undefined {
  switch (field) {
    case "name":
      if (!v.name) return "Please tell me your name.";
      if (v.name.length < 2) return "That name looks a little short.";
      if (v.name.length > LIMITS.name) return `Please keep it under ${LIMITS.name} characters.`;
      return;
    case "email":
      if (!v.email) return "I'll need an email to reply to.";
      if (v.email.length > LIMITS.email || !EMAIL_RE.test(v.email))
        return "That email address doesn't look right.";
      return;
    case "company":
      if (v.company.length > LIMITS.company) return `Please keep it under ${LIMITS.company} characters.`;
      return;
    case "projectType":
      if (!(projectTypes as readonly string[]).includes(v.projectType))
        return "Pick the option that fits best.";
      return;
    case "budget":
      if (!(budgets as readonly string[]).includes(v.budget))
        return "Pick a budget range — “Not sure yet” is fine.";
      return;
    case "details":
      if (v.details.length < LIMITS.detailsMin)
        return `A few more words, please — at least ${LIMITS.detailsMin} characters.`;
      if (v.details.length > LIMITS.details) return `Please keep it under ${LIMITS.details} characters.`;
      return;
  }
}

export const FIELD_ORDER: (keyof ContactValues)[] = [
  "name",
  "email",
  "company",
  "projectType",
  "budget",
  "details",
];

export function validate(v: ContactValues): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of FIELD_ORDER) {
    const e = validateField(f, v);
    if (e) errors[f] = e;
  }
  return errors;
}

/** Pre-filled email (subject + body), used as a fallback when sending fails. */
export function enquiryDraft(to: string, v: ContactValues) {
  const body = [
    `Name: ${v.name}`,
    `Email: ${v.email}`,
    v.company ? `Company / Brand: ${v.company}` : null,
    v.projectType ? `Project type: ${v.projectType}` : null,
    v.budget ? `Budget: ${v.budget}` : null,
    "",
    v.details,
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
  const subject = `Project enquiry${v.projectType ? ` — ${v.projectType}` : ""}`;
  return { to, subject, body };
}
