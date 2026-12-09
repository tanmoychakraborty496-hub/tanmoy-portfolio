/**
 * Email link helpers.
 *
 * `mailto:` only works when the visitor has a mail app set up. On desktops
 * without one the click silently does nothing, so `launchEmail` opens the
 * mail app first and, if the page never loses focus (= nothing handled the
 * link), falls back to Gmail's web compose window with the same pre-filled
 * recipient, subject and body.
 */

export type EmailDraft = { to: string; subject?: string; body?: string };

/** Default subject/body for general "email me" links. */
export const DEFAULT_SUBJECT = "Project enquiry — via portfolio";
export const DEFAULT_BODY = "Hi Tanmoy,\n\n";

export function mailtoHref({ to, subject, body }: EmailDraft) {
  const q = new URLSearchParams();
  if (subject) q.set("subject", subject);
  if (body) q.set("body", body);
  // mailto wants %20 for spaces, not "+".
  const query = q.toString().replace(/\+/g, "%20");
  return `mailto:${to}${query ? `?${query}` : ""}`;
}

export function gmailComposeHref({ to, subject, body }: EmailDraft) {
  const q = new URLSearchParams({ view: "cm", fs: "1", to });
  if (subject) q.set("su", subject);
  if (body) q.set("body", body);
  return `https://mail.google.com/mail/?${q.toString()}`;
}

/** How long to wait for the mail app to take focus before using Gmail. */
const FALLBACK_DELAY = 900;

/**
 * Open the visitor's mail app; fall back to Gmail compose if nothing
 * handled the mailto link. Must be called from a user gesture (click).
 */
export function launchEmail(draft: EmailDraft) {
  let handled = false;
  const markHandled = () => {
    handled = true;
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") handled = true;
  };
  window.addEventListener("blur", markHandled);
  window.addEventListener("pagehide", markHandled);
  document.addEventListener("visibilitychange", onVisibility);

  window.location.href = mailtoHref(draft);

  window.setTimeout(() => {
    window.removeEventListener("blur", markHandled);
    window.removeEventListener("pagehide", markHandled);
    document.removeEventListener("visibilitychange", onVisibility);
    if (handled || !document.hasFocus()) return;
    const gmail = gmailComposeHref(draft);
    const win = window.open(gmail, "_blank", "noopener,noreferrer");
    // Popup blocked → open Gmail in this tab rather than doing nothing.
    if (!win) window.location.href = gmail;
  }, FALLBACK_DELAY);
}

/** Copy text, with a fallback for browsers that block the Clipboard API. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}
