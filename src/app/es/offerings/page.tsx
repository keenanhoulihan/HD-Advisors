import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { OfferingsView } from "@/views/OfferingsView";
import offeringsEs from "../../../../content/es/pages/offerings.json";
import offerings from "../../../../content/pages/offerings.json";

export const generateMetadata = async () => pageMetadata("/offerings", "es");

export default function OfferingsSpanishPage() {
  return <OfferingsView data={bilingual("offerings", offerings, offeringsEs)} />;
}
