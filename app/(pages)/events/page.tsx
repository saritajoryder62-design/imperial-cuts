import type { Metadata } from "next";
import { CalendarIcon } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Events",
  description: "Pop-ups, community days and shop nights at Imperial Cuts Te Puke. Coming soon.",
};

export default function EventsPage() {
  return (
    <main className="mx-auto max-w-[900px] px-5 py-20 text-center md:px-8 md:py-[120px]">
      <p className="eyebrow mb-3">Events</p>
      <h1 className="display mb-5 text-[40px] leading-[1.05] text-white md:text-[64px]">
        What&apos;s on at <span className="text-gold">Imperial Cuts</span>
      </h1>
      <p className="mx-auto mb-10 max-w-[560px] text-lg text-text-muted">
        Pop-ups, community days and shop nights are on the way. Details coming soon – follow us on Facebook to be
        first to hear.
      </p>

      {/* TODO(client): list upcoming events here once there are some. */}
      <div className="mb-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border-strong px-8 py-12 text-text-faint">
        <CalendarIcon size={40} className="text-gold" />
        <p className="text-[15px] tracking-[0.15em] uppercase">No events announced yet</p>
      </div>

      <a href={site.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
        Follow on Facebook<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </main>
  );
}
