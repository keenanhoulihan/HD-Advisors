import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { AboutView } from "@/views/AboutView";
import aboutEs from "../../../content/es/pages/about.json";
import about from "../../../content/pages/about.json";

export const generateMetadata = async () => pageMetadata("/about", "en");

export default function AboutPage() {
  return <AboutView data={bilingual("about", about, aboutEs)} />;
}
