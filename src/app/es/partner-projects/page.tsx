import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { PartnersView } from "@/views/PartnersView";
import partnersEs from "../../../../content/es/pages/partners.json";
import partners from "../../../../content/pages/partners.json";

export const generateMetadata = async () => pageMetadata("/partner-projects", "es");

export default function PartnerProjectsSpanishPage() {
  return <PartnersView data={bilingual("partners", partners, partnersEs)} />;
}
