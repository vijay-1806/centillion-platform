import { c, labels } from "@/lib/content";
import SmoothScrollWrapper from "@/components/layout/SmoothScrollWrapper";
import Header from "@/components/nordan/Header";
import HeroSection from "@/components/nordan/HeroSection";
import MissionSection from "@/components/nordan/MissionSection";
import SceneSection from "@/components/nordan/SceneSection";
import OfferingsSection from "@/components/nordan/OfferingsSection";
import AdvisorySection from "@/components/nordan/AdvisorySection";
import ContactSection from "@/components/nordan/ContactSection";
import FooterSection from "@/components/nordan/FooterSection";

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">
        {labels.skip}
      </a>
      <Header />
      <SmoothScrollWrapper>
        <main id="main">
          <HeroSection />
          <MissionSection />
          <SceneSection
            id="pharma"
            className="product-scene"
            eyebrow={c.pharma.eyebrow}
            title={c.pharma.title}
            image={c.pharma.image}
            imageAlt={c.pharma.imageAlt}
            lines={c.pharma.lines}
            ctaLabel={c.pharma.cta}
            ctaHref="#advisory"
          />
          <SceneSection
            id="bfsi"
            className="product-scene"
            eyebrow={c.bfsi.eyebrow}
            title={c.bfsi.title}
            image={c.bfsi.image}
            imageAlt={c.bfsi.imageAlt}
            lines={c.bfsi.lines}
            ctaLabel={c.bfsi.cta}
            ctaHref="#advisory"
          />
          <OfferingsSection />
          <SceneSection
            id="architecture"
            className="backbone-scene"
            eyebrow={c.backbone.eyebrow}
            title={c.backbone.title}
            image={c.backbone.image}
            imageAlt={c.backbone.imageAlt}
            body={c.backbone.body}
            paperEditorial={true}
          />
          <AdvisorySection />
          <ContactSection />
        </main>
        <FooterSection />
      </SmoothScrollWrapper>
    </>
  );
}
