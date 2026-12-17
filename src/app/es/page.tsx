import { HeroLogoArt } from "@/components/HeroLogoArt";
import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { HomeView } from "@/views/HomeView";
import approachEs from "../../../content/es/pages/approach.json";
import homeEs from "../../../content/es/pages/home.json";
import approach from "../../../content/pages/approach.json";
import home from "../../../content/pages/home.json";

export const generateMetadata = async () => pageMetadata("/", "es");

const homeData = bilingual("home", home, homeEs);
const approachData = bilingual("approach", approach, approachEs);
const data = { en: { ...homeData.en, ...approachData.en }, es: { ...homeData.es, ...approachData.es } };

export default function HomeSpanishPage() {
  return <HomeView data={data} heroLogoArt={<HeroLogoArt />} />;
}
