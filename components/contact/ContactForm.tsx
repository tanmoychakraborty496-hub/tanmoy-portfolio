"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { submitContact } from "@/app/contact/actions";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { profile, whatsappHref } from "@/lib/content";
import { EmailLink } from "@/components/ui/EmailLink";
import {
  FIELD_ORDER,
  LIMITS,
  budgets,
  enquiryDraft,
  projectTypes,
  readValues,
  validate,
  validateField,
  type ContactErrorReason,
  type ContactState,
  type ContactValues,
  type FieldErrors,
} from "@/lib/contact";

const initial: ContactState = { status: "idle" };

/** Wrapper so "Send another message" can fully reset the form + action state. */
export function ContactForm() {
  const [round, setRound] = useState(0);
  return <FormInner key={round} onReset={() => setRound((r) => r + 1)} />;
}

function FormInner({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(submitContact, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const startedRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  // Blocks a second submit (double click / repeated Enter) until the server
  // has answered the first one; `pending` alone flips a render too late.
  const inFlight = useRef(false);

  // Client-side errors are tied to the server state they were made against,
  // so a fresh server response resets them.
  const [client, setClient] = useState<{ for: ContactState; errors: FieldErrors }>({
    for: state,
    errors: {},
  });
  const clientErrors = client.for === state ? client.errors : {};
  const serverErrors = state.status === "invalid" ? state.errors : {};
  const errors: FieldErrors = { ...serverErrors, ...clientErrors };

  const values: ContactValues | undefined =
    state.status === "invalid" || state.status === "error" ? state.values : undefined;

  // Time-trap for bots: record when the form was first shown.
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now());
  }, []);

  // After a server round-trip, focus the first invalid field or the status message.
  useEffect(() => {
    inFlight.current = false;
    if (state.status === "invalid") {
      const first = FIELD_ORDER.find((f) => state.errors[f]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    } else if (state.status === "error" || state.status === "success") {
      statusRef.current?.focus();
    }
  }, [state]);

  const setFieldError = (field: keyof ContactValues, msg: string | undefined) =>
    setClient((c) => ({
      for: state,
      errors: { ...(c.for === state ? c.errors : {}), [field]: msg },
    }));

  const check = (field: keyof ContactValues, onlyIfShown = false) => {
    if (!formRef.current) return;
    if (onlyIfShown && !errors[field]) return;
    setFieldError(field, validateField(field, readValues(new FormData(formRef.current))));
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (inFlight.current || pending) {
      e.preventDefault();
      return;
    }
    const v = readValues(new FormData(e.currentTarget));
    const errs = validate(v);
    if (Object.keys(errs).length) {
      e.preventDefault();
      setClient({ for: state, errors: errs });
      const first = FIELD_ORDER.find((f) => errs[f]);
      if (first) e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    inFlight.current = true;
  };

  if (state.status === "success") {
    return <SuccessPanel statusRef={statusRef} onReset={onReset} />;
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="relative"
      aria-describedby="form-status"
      aria-busy={pending || undefined}
    >
      {/* Spam traps (hidden from people and assistive tech) */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <input ref={startedRef} type="hidden" name="startedAt" defaultValue="" />

      <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 [&>*]:min-w-0">
        <TextField
          index="01"
          label="Full name"
          name="name"
          autoComplete="name"
          defaultValue={values?.name}
          maxLength={LIMITS.name}
          error={errors.name}
          onBlur={() => check("name")}
          onChange={() => check("name", true)}
          required
        />
        <TextField
          index="02"
          label="Email address"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={values?.email}
          maxLength={LIMITS.email}
          error={errors.email}
          onBlur={() => check("email")}
          onChange={() => check("email", true)}
          required
        />
        <div className="sm:col-span-2">
          <TextField
            index="03"
            label="Company / Brand"
            optional
            name="company"
            autoComplete="organization"
            defaultValue={values?.company}
            maxLength={LIMITS.company}
            error={errors.company}
            onBlur={() => check("company")}
          />
        </div>
      </div>

      <ChipGroup
        index="04"
        legend="Project type"
        name="projectType"
        options={projectTypes}
        defaultValue={values?.projectType}
        error={errors.projectType}
        onChange={() => check("projectType")}
      />

      <ChipGroup
        index="05"
        legend="Estimated budget"
        name="budget"
        options={budgets}
        defaultValue={values?.budget}
        error={errors.budget}
        onChange={() => check("budget")}
      />

      <DetailsField
        defaultValue={values?.details}
        error={errors.details}
        onBlur={() => check("details")}
        onChangeCheck={() => check("details", true)}
      />

      <div
        id="form-status"
        ref={statusRef}
        tabIndex={-1}
        aria-live="polite"
        className="mt-10 outline-none"
      >
        {state.status === "error" && values ? <ErrorPanel reason={state.reason} values={values} /> : null}
      </div>

      <div className="mt-10 flex flex-col-reverse items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xs text-xs leading-relaxed text-dim">
          Your details are only used to reply to your enquiry.
        </p>
        <SubmitButton pending={pending} />
      </div>
    </form>
  );
}

/* ───────────────────────── Fields ───────────────────────── */

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  index: string;
  label: string;
  name: keyof ContactValues;
  error?: string;
  optional?: boolean;
};

function TextField({ index, label, name, error, optional, ...rest }: TextFieldProps) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className="group/field relative min-w-0">
      <label htmlFor={id} className="flex items-baseline gap-3">
        <span className="font-sans text-xs font-semibold tabular-nums text-coral">{index}</span>
        <span className="eyebrow !text-paper/80">
          {label}
          {optional ? <span className="ml-2 normal-case tracking-normal text-dim">(optional)</span> : null}
        </span>
      </label>
      <div className="relative mt-4">
        <input
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          className="peer w-full border-b border-line-strong bg-transparent pb-3 font-display text-2xl text-paper outline-none transition-colors placeholder:text-dim aria-[invalid=true]:border-coral/70 sm:text-3xl"
          {...rest}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-coral transition-transform duration-700 ease-[var(--ease-out-expo)] peer-focus:scale-x-100"
        />
      </div>
      <FieldError id={errId} error={error} />
    </div>
  );
}

function ChipGroup({
  index,
  legend,
  name,
  options,
  defaultValue,
  error,
  onChange,
}: {
  index: string;
  legend: string;
  name: keyof ContactValues;
  options: readonly string[];
  defaultValue?: string;
  error?: string;
  onChange: () => void;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <fieldset
      className="mt-12"
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? errId : undefined}
    >
      <legend className="flex items-baseline gap-3">
        <span className="font-sans text-xs font-semibold tabular-nums text-coral">{index}</span>
        <span className="eyebrow !text-paper/80">{legend}</span>
      </legend>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {options.map((opt) => (
          <label key={opt} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={opt}
              defaultChecked={defaultValue === opt}
              onChange={onChange}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span className="block rounded-full border border-line-strong px-4 py-2.5 text-sm text-paper/80 transition-all duration-300 hover:border-coral/70 hover:text-paper peer-checked:border-coral peer-checked:bg-coral peer-checked:text-ink peer-focus-visible:ring-2 peer-focus-visible:ring-coral peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ink">
              {opt}
            </span>
          </label>
        ))}
      </div>
      <FieldError id={errId} error={error} />
    </fieldset>
  );
}

function DetailsField({
  defaultValue,
  error,
  onBlur,
  onChangeCheck,
}: {
  defaultValue?: string;
  error?: string;
  onBlur: () => void;
  onChangeCheck: () => void;
}) {
  const id = useId();
  const errId = `${id}-err`;
  const [count, setCount] = useState(defaultValue?.length ?? 0);
  const near = count > LIMITS.details * 0.9;
  return (
    <div className="mt-12">
      <label htmlFor={id} className="flex items-baseline gap-3">
        <span className="font-sans text-xs font-semibold tabular-nums text-coral">06</span>
        <span className="eyebrow !text-paper/80">Project details</span>
      </label>
      <div className="relative mt-4">
        <textarea
          id={id}
          name="details"
          rows={5}
          defaultValue={defaultValue}
          maxLength={LIMITS.details}
          placeholder="Tell me about the brand, goals, timeline and anything you have in mind…"
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-count${error ? ` ${errId}` : ""}`}
          onBlur={onBlur}
          onChange={(e) => {
            setCount(e.currentTarget.value.length);
            onChangeCheck();
          }}
          className="peer w-full resize-y rounded-card border border-line-strong bg-surface/60 p-5 text-lg leading-relaxed text-paper outline-none transition-colors placeholder:text-dim focus:border-coral/70 aria-[invalid=true]:border-coral/70"
        />
      </div>
      <div className="mt-2 flex items-start justify-between gap-4">
        <FieldError id={errId} error={error} />
        <span id={`${id}-count`} className={`ml-auto shrink-0 font-sans tabular-nums text-xs ${near ? "text-coral" : "text-dim"}`}>
          {count}/{LIMITS.details}
        </span>
      </div>
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return (
    <p
      id={id}
      className={`grid text-sm text-coral transition-[grid-template-rows,opacity,margin] duration-500 ease-[var(--ease-out-expo)] ${
        error ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
      }`}
    >
      <span className="flex items-center gap-2 overflow-hidden">
        {error ? (
          <>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden className="shrink-0">
              <circle cx="6" cy="6" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M6 3.2v3.4M6 8.4v.4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            {error}
          </>
        ) : null}
      </span>
    </p>
  );
}

/* ───────────────────────── Submit + states ───────────────────────── */

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      data-cursor={pending ? undefined : "Send"}
      className="group relative inline-flex min-w-[15rem] items-center justify-between gap-6 overflow-hidden rounded-full bg-coral py-4 pl-7 pr-2 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-ink transition-[opacity,transform] duration-300 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
    >
      <span className="absolute inset-0 translate-y-full rounded-full bg-paper transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0 group-disabled:translate-y-full" />
      <span className="relative">{pending ? "Sending…" : "Send message"}</span>
      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink text-coral transition-transform duration-500 group-hover:rotate-[-45deg]">
        {pending ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-coral border-t-transparent" aria-hidden />
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M1 7h12m0 0L7.5 1.5M13 7l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        )}
      </span>
    </button>
  );
}

const ERROR_COPY: Record<ContactErrorReason, { title: string; text: string }> = {
  "too-fast": {
    title: "That was quick — please press Send once more.",
    text: "Your details are still filled in. Give them a quick check and send again, or reach me directly below.",
  },
  "not-configured": {
    title: "Your message couldn't be sent.",
    text: "Nothing was lost — your details are still filled in. Please send it directly instead; it's pre-filled for you.",
  },
  "send-failed": {
    title: "Something went wrong sending your message.",
    text: "Please try again in a moment, or reach me directly — your message is pre-filled below.",
  },
};

function ErrorPanel({ reason, values }: { reason: ContactErrorReason; values: ContactValues }) {
  const summary = `Hi Tanmoy, I'm ${values.name}. ${values.projectType} · ${values.budget}\n\n${values.details}`;
  const copy = ERROR_COPY[reason];
  return (
    <div role="alert" className="rounded-card border border-coral/40 bg-coral/[0.07] p-6">
      <p className="font-display text-xl font-semibold">{copy.title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy.text}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <EmailLink {...enquiryDraft(profile.email, values)} className="btn btn-primary">
          Send via email
        </EmailLink>
        <a
          href={whatsappHref(summary)}
          target="_blank"
          rel="noreferrer"
          className="btn btn-outline"
        >
          Send on WhatsApp
        </a>
      </div>
    </div>
  );
}

function SuccessPanel({
  statusRef,
  onReset,
}: {
  statusRef: React.RefObject<HTMLDivElement | null>;
  onReset: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const path = root.current?.querySelector<SVGPathElement>(".tick");
      if (path) {
        const len = path.getTotalLength();
        gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 0.9, delay: 0.3, ease: "power2.inOut" });
      }
      gsap.from(".success-item", { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="flex min-h-[32rem] flex-col items-start justify-center">
      <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
        <span className="success-item flex h-20 w-20 items-center justify-center rounded-full bg-lime text-ink">
          <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden>
            <path className="tick" d="M8 17.5 14.5 24 26 11" stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h2 className="success-item type-section mt-10">
          Message <span className="text-lime">sent.</span>
        </h2>
        <p className="success-item mt-5 max-w-md text-lg leading-relaxed text-muted">
          Thank you — your enquiry is in my inbox. I&apos;ll read it properly and get back to you by email.
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="success-item mt-10 font-sans font-semibold text-xs uppercase tracking-[var(--tracking-label)] text-muted link-underline hover:text-paper"
      >
        Send another message
      </button>
    </div>
  );
}
