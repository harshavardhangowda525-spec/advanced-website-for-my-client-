import { SmoothScroll } from "@/components/ui/SmoothScroll";
import { Cursor } from "@/components/ui/Cursor";
import { Nav, MobileActionBar } from "@/components/ui/Nav";
import { Footer } from "@/components/ui/Footer";
import { Hero } from "@/components/sections/Hero";
import { BrandReveal } from "@/components/sections/BrandReveal";
import { TwoWorlds } from "@/components/sections/TwoWorlds";
import { TreatmentCarousel } from "@/components/sections/TreatmentCarousel";
import { ToothExplorer } from "@/components/sections/ToothExplorer";
import { Doctor } from "@/components/sections/Doctor";
import { Fitness } from "@/components/sections/Fitness";
import { Journey } from "@/components/sections/Journey";
import { Testimonials } from "@/components/sections/Testimonials";
import { Appointment } from "@/components/sections/Appointment";

export default function Home() {
  return (
    <SmoothScroll>
      <Cursor />
      <Nav />
      <main id="main">
        <Hero />
        <BrandReveal />
        <TwoWorlds />
        <TreatmentCarousel />
        <ToothExplorer />
        <Doctor />
        <Fitness />
        <Journey />
        <Testimonials />
        <Appointment />
      </main>
      <Footer />
      <MobileActionBar />
    </SmoothScroll>
  );
}
