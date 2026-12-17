import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { PartnersView } from "@/views/PartnersView";
import partnersEs from "../../../content/es/pages/partners.json";
import partners from "../../../content/pages/partners.json";

export const generateMetadata = async () => pageMetadata("/partner-projects", "en");

export default function PartnerProjectsPage() {
  return <PartnersView data={bilingual("partners", partners, partnersEs)} />;
}
