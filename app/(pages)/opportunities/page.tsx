import type { Metadata } from "next";
import { CheckCircleIcon, ScissorsIcon } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Opportunities",
  description: "Collaborate with Imperial Barbers Te Puke, or join the crew as a barber.",
};

const cards = [
  {
    icon: CheckCircleIcon,
    title: "Collaborate with us",
    body: "We're interested in teaming up with like-minded local businesses – think brand collabs, events, cross-promotions, sponsorships and community projects. If you've got an idea that brings people together and lifts Te Puke, we want to hear it.",
    points: ["Brand & product collaborations", "Pop-ups, events & community days", "Sponsorships & local partnerships"],
    cta: "Get in touch",
    subject: "Collaboration with Imperial Barbers",
  },
  {
    icon: ScissorsIcon,
    title: "Barbers wanted",
    body: "We're looking for skilled, experienced barbers to join the crew. If you've got sharp fades, clean line-ups, great chat and a passion for the craft, there could be a chair here with your name on it.",
    points: ["Proven barbering experience", "Strong fades, beard work & customer care", "Reliable, professional & team-minded"],
    cta: "Apply now",
    subject: "Barber application",
  },
];

export default function OpportunitiesPage() {
  return (
    <main className="mx-auto max-w-310 px-5 pt-20 pb-24 md:px-8 md:pt-24 md:pb-[120px]">
      <div className="mx-auto mb-14 max-w-[760px] text-center md:mb-[72px]">
        <p className="eyebrow mb-3">Opportunities</p>
        <h1 className="display mb-5 text-[40px] leading-[1.05] text-white md:text-[64px]">
          Grow <span className="text-gold">with us</span>
        </h1>
        <p className="text-lg text-text-muted">
          Imperial Barbers is building something special in Te Puke, and we&apos;re always keen to connect with good
          people – whether you run a business or you&apos;re a barber who takes pride in the craft.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        {cards.map(({ icon: Icon, title, body, points, cta, subject }) => (
          <article
            key={title}
            className="flex flex-col gap-[18px] rounded-2xl border border-border bg-surface p-8 md:p-12"
          >
            <Icon size={36} className="text-gold" />
            <h2 className="display text-[28px] text-text md:text-[32px]">{title}</h2>
            <p className="text-[17px] text-text-muted">{body}</p>
            <ul className="flex list-disc flex-col gap-1.5 pl-5 text-base text-text-muted marker:text-gold">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="mt-auto pt-3">
              <a href={`mailto:${site.email}?subject=${encodeURIComponent(subject)}`} className="btn btn-primary px-[30px]">
                {cta}
              </a>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-12 text-center text-[15px] text-text-subtle">
        Send your details, portfolio or idea to{" "}
        <a href={`mailto:${site.email}`} className="link-gold font-semibold break-all">
          {site.email}
        </a>
      </p>
    </main>
  );
}
