import HomeHero from "@/components/home/HomeHero";
import SocialLinks from "@/components/site/SocialLinks";
import { getInterests } from "@/lib/content";

/** "Chess Player" → "chess player", keeping acronyms: "AI Enthusiast" → "AI enthusiast". */
const asTrait = (label: string) => label.replace(/\b[A-Z][a-z]+\b/g, (word) => word.toLowerCase());

export default async function Home() {
  const interests = await getInterests();
  const traits = interests.map((i) => asTrait(i.label)).filter(Boolean);

  return <HomeHero traits={traits.length ? traits : ["problem solver"]} socials={<SocialLinks />} />;
}
