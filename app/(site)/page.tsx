import { About } from "@/components/home/about";
import { BarberCarousel } from "@/components/home/barber-carousel";
import { Hero } from "@/components/home/hero";
import { Location } from "@/components/home/location";
import { ServiceCircles } from "@/components/home/service-circles";
import { Services } from "@/components/home/services";
import { getCatalog } from "@/lib/catalog";

export default async function HomePage() {
  const { barbers } = await getCatalog();

  return (
    <main>
      <Hero />
      <ServiceCircles />
      <About />
      <Services />

      {barbers.length > 0 && (
        <section id="barbers" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-[120px]">
          <p className="mb-4 text-sm font-semibold tracking-[0.2em] text-gold uppercase">The Team</p>
          <h2 className="display mb-10 text-[40px] text-text md:mb-16 md:text-[56px]">Meet our barbers</h2>
          <BarberCarousel barbers={barbers} />
        </section>
      )}

      <Location />
    </main>
  );
}
