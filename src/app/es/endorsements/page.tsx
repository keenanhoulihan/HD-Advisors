import { notFound } from "next/navigation";
import { clients, endorsements, endorsementsPage } from "@/content/endorsements";
import { pageMetadata } from "@/content/meta";
import { site } from "@/content/site";
import { bilingual } from "@/lib/locale";
import { EndorsementsView } from "@/views/EndorsementsView";
import endorsementsEs from "../../../../content/es/pages/endorsements.json";

/*
 * Endorsements + Clients. Kate is still gathering these, so the page ships
 * with a "coming soon" state and no sample content. It stays out of the menu
 * and the route returns a 404 until "Show the Endorsements page in the menu"
 * is turned on in Tina (Site Settings).
 */

export const generateMetadata = async () => ({
  ...pageMetadata("/endorsements", "es"),
  robots: site.showEndorsements ? undefined : { index: false, follow: false },
});

export default function EndorsementsSpanishPage() {
  if (!site.showEndorsements) notFound();

  return (
    <EndorsementsView
      data={bilingual("endorsementsPage", endorsementsPage, endorsementsEs)}
      endorsements={endorsements}
      clients={clients}
    />
  );
}
