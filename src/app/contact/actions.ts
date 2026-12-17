"use server";

import { Resend } from "resend";
import { z } from "zod";
import { budgetOptions, contactCopy, timelineOptions } from "@/content/contact";
import type { Locale, Localized } from "@/lib/locale";
import contactEs from "../../../content/es/pages/contact.json";
import { HONEYPOT_FIELD, type ContactField, type ContactState } from "./shared";

const MESSAGES = {
  en: {
    ...contactCopy,
    choice: "Please choose one of the options.",
    name: "Please share your name.",
    nameLong: "Please keep your name under 120 characters.",
    email: "Please enter a valid email address.",
    organizationLong: "Please keep this under 200 characters.",
    message: "Tell us a little more so we can be helpful.",
    messageLong: "Please keep your note under 5,000 characters.",
  },
  es: {
    ...contactEs.contactCopy,
    choice: "Por favor, elija una de las opciones.",
    name: "Por favor, escriba su nombre.",
    nameLong: "Por favor, use menos de 120 caracteres.",
    email: "Por favor, escriba un correo electrónico válido.",
    organizationLong: "Por favor, use menos de 200 caracteres.",
    message: "Cuéntenos un poco más para poder ayudarle.",
    messageLong: "Por favor, use menos de 5,000 caracteres.",
  },
} satisfies Localized<Record<string, string>>;

const schemaFor = (locale: Locale) => {
  const say = MESSAGES[locale];
  // Either language's choices count, in case someone switches with the form half filled in.
  const optionalChoice = (options: readonly string[]) => z.string().refine((value) => value === "" || options.includes(value), say.choice);
  return z.object({
    name: z.string().trim().min(1, say.name).max(120, say.nameLong),
    email: z.string().trim().max(254).pipe(z.email(say.email)),
    organization: z.string().trim().max(200, say.organizationLong),
    message: z.string().trim().min(10, say.message).max(5000, say.messageLong),
    timeline: optionalChoice([...timelineOptions, ...contactEs.timelineOptions]),
    budget: optionalChoice([...budgetOptions, ...contactEs.budgetOptions]),
  });
};

const FIELDS: ContactField[] = ["name", "email", "organization", "message", "timeline", "budget"];

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  // Report success to bots so they move on without retrying.
  if (read(HONEYPOT_FIELD)) return { status: "success" };

  const values = Object.fromEntries(FIELDS.map((field) => [field, read(field)])) as Record<ContactField, string>;
  const locale: Locale = read("locale") === "es" ? "es" : "en";
  const copy = MESSAGES[locale];
  const parsed = schemaFor(locale).safeParse(values);
  if (!parsed.success) {
    return {
      status: "error",
      message: copy.invalid,
      errors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set");
    return { status: "error", message: copy.unavailable, values };
  }

  const { name, email, organization, message, timeline, budget } = parsed.data;
  const subject = `New inquiry from ${name}${organization ? `, ${organization}` : ""}`.replace(/\s+/g, " ");

  const { error } = await new Resend(apiKey).emails.send({
    from: process.env.CONTACT_FROM_EMAIL ?? "HD Advisors website <onboarding@resend.dev>",
    to,
    replyTo: email,
    subject,
    text: [
      `Name: ${name}`,
      `Email: ${email}`,
      `Organization: ${organization || "Not provided"}`,
      `Timeline: ${timeline || "Not provided"}`,
      `Budget: ${budget || "Not provided"}`,
      `Written on the ${locale === "es" ? "Spanish" : "English"} site`,
      "",
      "What's going on:",
      message,
    ].join("\n"),
  });

  if (error) {
    console.error("[contact] Resend failed", error);
    return { status: "error", message: copy.unavailable, values };
  }

  return { status: "success" };
}
