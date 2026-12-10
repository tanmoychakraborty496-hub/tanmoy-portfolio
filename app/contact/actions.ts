"use server";

import { profile } from "@/lib/content";
import { readValues, validate, type ContactState } from "@/lib/contact";
import { color } from "@/lib/tokens";

/**
 * Contact form Server Action.
 *
 * Delivery uses Resend (https://resend.com) via its REST API. Configure:
 *   RESEND_API_KEY      required — your Resend API key
 *   CONTACT_TO_EMAIL    optional — inbox for enquiries (default: profile.email)
 *   CONTACT_FROM_EMAIL  optional — verified sender, e.g. "Portfolio <hello@yourdomain.com>".
 *                       Defaults to Resend's test sender, which can only deliver
 *                       to the email address that owns the Resend account.
 *
 * Local dev: put the variables in `.dev.vars` (see `.dev.vars.example`).
 * Production: `npx wrangler secret put RESEND_API_KEY`.
 *
 * Without RESEND_API_KEY the action reports "not-configured" (never a fake
 * success) and the form offers a pre-filled email / WhatsApp instead.
 */
const MIN_FILL_MS = 2500;

export async function submitContact(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = readValues(formData);

  // Spam trap 1: hidden honeypot field. Only bots fill it in, so they get a
  // silent "success" (and stop retrying). People never see this path.
  const honeypot = String(formData.get("website") ?? "");
  if (honeypot) {
    console.warn("[contact] Honeypot filled — submission dropped as spam.");
    return { status: "success" };
  }

  const errors = validate(values);
  if (Object.keys(errors).length) {
    return { status: "invalid", errors, values };
  }

  // Spam trap 2: minimum time on the form. A real person (e.g. using autofill)
  // can trip this, so it is reported honestly and they can simply resend.
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (startedAt && Date.now() - startedAt < MIN_FILL_MS) {
    return { status: "error", reason: "too-fast", values };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[contact] RESEND_API_KEY is not set — enquiry not delivered.");
    return { status: "error", reason: "not-configured", values };
  }

  const to = process.env.CONTACT_TO_EMAIL || profile.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

  const rows: [string, string][] = [
    ["Name", values.name],
    ["Email", values.email],
    ["Company / Brand", values.company || "—"],
    ["Project type", values.projectType],
    ["Budget", values.budget],
  ];

  const html = `
    <div style="font-family:Montserrat,Helvetica,Arial,sans-serif;max-width:560px;margin:auto;color:${color.background}">
      <h2 style="margin:0 0 16px;font-size:20px">New project enquiry</h2>
      <table style="border-collapse:collapse;width:100%;font-size:14px">
        ${rows
          .map(
            ([k, v]) =>
              `<tr><td style="padding:8px 12px 8px 0;color:#6f706a;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:8px 0">${escapeHtml(v)}</td></tr>`,
          )
          .join("")}
      </table>
      <div style="margin-top:20px;padding:16px;border-left:3px solid ${color.coral};background:#f6f3ef;white-space:pre-wrap;font-size:14px;line-height:1.6">${escapeHtml(values.details)}</div>
    </div>`;

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${values.details}`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: [values.email],
        subject: `New enquiry — ${values.projectType} — ${values.name}`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
      return { status: "error", reason: "send-failed", values };
    }
    return { status: "success" };
  } catch (err) {
    console.error("[contact] Network error sending enquiry", err);
    return { status: "error", reason: "send-failed", values };
  }
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
