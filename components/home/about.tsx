import Image from "next/image";

const photo = "photo-bw block h-[220px] w-full rounded-2xl object-cover md:h-[300px]";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-[1240px] px-5 py-20 md:px-8 md:py-[88px]">
      <div className="grid items-center gap-12 md:grid-cols-2 md:gap-[72px]">
        <div className="grid grid-cols-2 gap-3">
          <Image
            src="/images/chair.jpg"
            alt="Barber chair with a striped cape"
            width={736}
            height={1104}
            sizes="(width >= 900px) 300px, 50vw"
            className={photo}
          />
          <Image
            src="/images/skin-fade-lineup.jpg"
            alt="Skin fade being lined up with a razor"
            width={736}
            height={1102}
            sizes="(width >= 900px) 300px, 50vw"
            className={photo}
          />
          <Image
            src="/images/beard-razor.jpg"
            alt="Straight-razor beard line-up"
            width={736}
            height={1104}
            sizes="(width >= 900px) 600px, 100vw"
            className={`${photo} col-span-2 object-[center_40%]`}
          />
        </div>

        <div>
          <p className="eyebrow mb-3">About Us</p>
          <h2 className="display mb-6 text-4xl text-white md:text-5xl">
            The baddest cuts <span className="text-gold">in town.</span>
          </h2>
          <p className="mb-8 text-[17px] text-text-muted">
            No fuss, no rush – just quality barbering for the whole whānau.
          </p>
          <a href="#barbers" className="btn btn-ghost">
            Meet the Team
          </a>
        </div>
      </div>
    </section>
  );
}
