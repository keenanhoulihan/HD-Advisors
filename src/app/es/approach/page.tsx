import { pageMetadata } from "@/content/meta";
import { bilingual } from "@/lib/locale";
import { ApproachView } from "@/views/ApproachView";
import approachEs from "../../../../content/es/pages/approach.json";
import approach from "../../../../content/pages/approach.json";

export const generateMetadata = async () => pageMetadata("/approach", "es");

export default function ApproachSpanishPage() {
  return <ApproachView data={bilingual("approach", approach, approachEs)} />;
}
