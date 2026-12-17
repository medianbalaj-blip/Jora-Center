import { useCatalog } from "../lib/catalog";
import { Page } from "../components/Page";
import { Marquee } from "../components/Marquee";
import { Hero } from "../sections/Hero";
import { Aisles } from "../sections/Aisles";
import { Spotlight } from "../sections/Spotlight";
import { Story } from "../sections/Story";
import { Offers } from "../sections/Offers";
import { Trail } from "../sections/Trail";
import { Trust } from "../sections/Trust";
import { CardTeaser } from "../sections/CardTeaser";
import { Stores } from "../sections/Stores";
import { Rail } from "../sections/Rail";
import { Ring3D } from "../sections/Ring3D";
import { SideRail } from "../components/SideRail";
import { ABOUT } from "../lib/site";

const PERKS = ["Dërgesë në të gjithë Kosovën", "Pagesë me para në dorëzim", "Fletushkë e re çdo javë", "Pikë në çdo blerje me Jora Center Card", "Komoran dhe Sllatinë e Madhe"];

export default function Home() {
  const { ready, collection, products, categories } = useCatalog();
  return (
    <Page title="Jora Center | Gjithçka për shtëpinë, familjen dhe përditshmërinë" deps={[ready]} className="home">
      <Hero />
      <Marquee className="mq--perks" speed={70}>
        {PERKS.map((p) => <span key={p}>{p}<i>✦</i></span>)}
      </Marquee>
      <section className="intro wrap" aria-label="Rreth Jora Center">
        <p className="intro__q" data-reveal="words">{ABOUT.short}</p>
        <dl className="intro__facts" data-reveal="stagger">
          <div><dt>Produkte në dyqanin online</dt><dd data-count={products.length}>{products.length}</dd></div>
          <div><dt>Kategori produktesh</dt><dd data-count={categories.length}>{categories.length}</dd></div>
          <div><dt>Dyqane, Komoran dhe Sllatinë e Madhe</dt><dd data-count="2">2</dd></div>
        </dl>
      </section>
      <Aisles />
      <Spotlight />
      <Rail title="Të rejat në raft" lead="Nga setet e kopshtit te makinat e kafesë dhe pajisjet e shtëpisë. Tërhiqni për t’i parë, prekni për detajet." products={collection("newArrivals")} cta={{ to: "/produktet", label: "Të gjitha produktet" }} />
      <Story />
      <Ring3D />
      <Offers />
      <Trail />
      <Trust />
      <CardTeaser />
      <Stores />
      <SideRail />
    </Page>
  );
}
