import { Loader } from "@/components/sections/Loader";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Work } from "@/components/sections/Work";
import { Playground } from "@/components/sections/Playground";
import { Career } from "@/components/sections/Career";
import { Toolkit } from "@/components/sections/Toolkit";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { Contact } from "@/components/sections/Contact";
import { Marquee } from "@/components/ui/Marquee";
import { PageTransition } from "@/components/ui/PageTransition";

export default function Home() {
  return (
    <>
      <Loader />
      <PageTransition>
      <main id="main">
        <Hero />
        <About />
        <Services />
        <Marquee
          items={["Brand Identity", "Campaign Design", "Motion Graphics", "Video Editing", "UI/UX", "Visual Storytelling"]}
        />
        <Work />
        <Playground />
        <Career />
        <Toolkit />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      </PageTransition>
    </>
  );
}
