"use client";

import { useActionState } from "react";
import { FieldLine } from "@/components/FieldLine";
import { useSite } from "@/components/SiteLive";
import { FluidCard } from "@/components/FluidCard";
import { ReachArrow, followPointer } from "@/components/ReachOut";
import type contactJson from "../../../content/pages/contact.json";
import { cn } from "@/lib/cn";
import { edit, list } from "@/lib/tina-live";
import { sendContact } from "./actions";
import { HONEYPOT_FIELD, type ContactField, type ContactState } from "./shared";

const initialState: ContactState = { status: "idle" };

const controlClass =
  "block w-full appearance-none rounded-none border-0 bg-transparent px-0 py-3 text-xl text-charcoal outline-none";

/** The form's words come from the Contact Page in Tina (`copy`); the server action validates against the saved JSON. */
export function ContactForm({ copy }: { copy: typeof contactJson }) {
  const { locale } = useSite();
  const { contactCopy, formLabels: labels } = copy;
  const [state, formAction, pending] = useActionState(sendContact, initialState);

  if (state.status === "success") {
    return (
      <div role="status">
        <FluidCard>
        <h2 className="text-h3 text-charcoal" {...edit(contactCopy, "successTitle")}>
          {contactCopy.successTitle}
        </h2>
        <p className="mt-4 text-slate" {...edit(contactCopy, "successBody")}>
          {contactCopy.successBody}
        </p>
        </FluidCard>
      </div>
    );
  }

  const field = (name: ContactField) => {
    const error = state.errors?.[name]?.[0];
    return {
      id: name,
      name,
      defaultValue: state.values?.[name] ?? "",
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${name}-error` : undefined,
    };
  };

  return (
    <form action={formAction} className="space-y-11">
      <input type="hidden" name="locale" value={locale} />
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-3xl bg-white/60 px-6 py-4 text-charcoal">
          {state.message}
        </p>
      )}

      <div className="grid gap-x-10 gap-y-11 sm:grid-cols-2">
        <Field label={labels.name} labelEdit={edit(labels, "name")} optionalText={labels.optional} htmlFor="name" error={state.errors?.name?.[0]}>
          <input {...field("name")} type="text" autoComplete="name" required className={controlClass} />
        </Field>
        <Field label={labels.email} labelEdit={edit(labels, "email")} optionalText={labels.optional} htmlFor="email" error={state.errors?.email?.[0]}>
          <input {...field("email")} type="email" autoComplete="email" required className={controlClass} />
        </Field>
      </div>

      <Field
        label={labels.organization}
        labelEdit={edit(labels, "organization")}
        optionalText={labels.optional}
        htmlFor="organization"
        optional
        error={state.errors?.organization?.[0]}>
        <input {...field("organization")} type="text" autoComplete="organization" className={controlClass} />
      </Field>

      <Field label={labels.message} labelEdit={edit(labels, "message")} optionalText={labels.optional} htmlFor="message" error={state.errors?.message?.[0]}>
        <textarea {...field("message")} rows={4} required className={cn(controlClass, "field-sizing-content min-h-36 resize-none")} />
      </Field>

      <div className="grid gap-x-10 gap-y-11 sm:grid-cols-2">
        <Field
          label={labels.timeline}
          labelEdit={edit(labels, "timeline")}
          optionalText={labels.optional}
          htmlFor="timeline"
          optional
          error={state.errors?.timeline?.[0]}>
          <select {...field("timeline")} className={cn(controlClass, "field-select cursor-pointer pr-8")}>
            <option value="">{labels.timelinePlaceholder}</option>
            {list(copy.timelineOptions).map((option, i) => (
              <option key={i}>{option}</option>
            ))}
          </select>
        </Field>
        <Field
          label={labels.budget}
          labelEdit={edit(labels, "budget")}
          optionalText={labels.optional}
          htmlFor="budget"
          optional
          error={state.errors?.budget?.[0]}>
          <select {...field("budget")} className={cn(controlClass, "field-select cursor-pointer pr-8")}>
            <option value="">{labels.budgetPlaceholder}</option>
            {list(copy.budgetOptions).map((option, i) => (
              <option key={i}>{option}</option>
            ))}
          </select>
        </Field>
      </div>

      <div aria-hidden="true" className="absolute left-[-9999px] h-px w-px overflow-hidden">
        <label htmlFor={HONEYPOT_FIELD}>Leave this field empty</label>
        <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={pending}
        onPointerMove={followPointer}
        className="reach-out relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full px-9 py-4 text-lg text-white disabled:cursor-wait disabled:opacity-70 sm:px-11 sm:text-xl"
        {...edit(labels, pending ? "sending" : "submit")}
      >
        <span className="relative">{pending ? labels.sending : labels.submit}</span>
        {!pending && <ReachArrow />}
      </button>
    </form>
  );
}

function Field({
  label,
  labelEdit,
  optionalText,
  htmlFor,
  optional,
  error,
  children,
}: {
  label: string;
  labelEdit: { "data-tina-field"?: string };
  optionalText: string;
  htmlFor: string;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="font-medium text-charcoal">
        <span {...labelEdit}>{label}</span>
        {optional && <span className="ml-2 text-sm font-normal text-slate">{optionalText}</span>}
      </label>
      <FieldLine>{children}</FieldLine>
      {error && (
        <p id={`${htmlFor}-error`} className="mt-3 text-sm font-medium text-purple">
          {error}
        </p>
      )}
    </div>
  );
}
