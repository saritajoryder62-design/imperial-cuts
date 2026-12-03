import { About } from "@/components/home/about";
import { BarberCarousel } from "@/components/home/barber-carousel";
import { Gallery } from "@/components/home/gallery";
import { Hero } from "@/components/home/hero";
import { LocalBusinessJsonLd } from "@/components/home/local-business-json-ld";
import { Location } from "@/components/home/location";
import { ServiceCircles } from "@/components/home/service-circles";
import { Services } from "@/components/home/services";
import { getCatalog } from "@/lib/catalog";

export default async function HomePage() {
  const { barbers, shopHours } = await getCatalog();

  return (
    <main>
      <LocalBusinessJsonLd hours={shopHours} />
      <Hero />
      <ServiceCircles />
      <About />
      <Services />
      <Gallery />

      {barbers.length > 0 && (
        <section id="barbers" className="mx-auto max-w-310 px-5 py-20 md:px-8 md:py-30">
          <p className="mb-4 text-sm font-semibold tracking-[0.2em] text-gold uppercase">The Team</p>
          <h2 className="display mb-10 text-[40px] text-text md:mb-16 md:text-[56px]">Meet our barbers</h2>
          <BarberCarousel barbers={barbers} />
        </section>
      )}

      <Location />
    </main>
  );
}
