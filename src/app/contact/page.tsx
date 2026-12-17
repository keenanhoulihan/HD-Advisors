import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { ContactView } from "@/views/ContactView";
import contactEs from "../../../content/es/pages/contact.json";
import contact from "../../../content/pages/contact.json";

export const generateMetadata = async () => pageMetadata("/contact", "en");

export default function ContactPage() {
  return <ContactView data={bilingual("contact", contact, contactEs)} />;
}
