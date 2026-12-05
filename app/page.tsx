import { Hero } from "@/components/sections/Hero";
import { Problems } from "@/components/sections/Problems";
import { Services } from "@/components/sections/Services";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Portfolio } from "@/components/sections/Portfolio";
import { WhyUs } from "@/components/sections/WhyUs";
import { Pricing } from "@/components/sections/Pricing";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";
import { getLandingContent } from "@/lib/landing-db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await getLandingContent();

  return (
    <>
      <Hero />
      <Problems />
      <Services data={content.services} />
      <HowItWorks data={content.howItWorks} />
      <Portfolio data={content.portfolio} />
      <WhyUs data={content.whyUs} />
      <Pricing data={content.pricing} />
      <Testimonials data={content.testimonials} />
      <FAQ data={content.faq} />
      <CTA />
    </>
  );
}
