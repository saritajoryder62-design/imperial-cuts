import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact/contact-form";
import { resolveContactTopic } from "@/lib/contact/schema";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send an enquiry to Imperial Barbers Te Puke for bookings, collaborations, or barber roles.",
};

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <main className="mx-auto max-w-225 px-5 pt-14 pb-24 md:px-8 md:pt-20">
      <div className="mb-10 md:mb-12">
        <p className="eyebrow mb-3">Contact Us</p>
        <h1 className="display mb-4 text-[40px] leading-[1.05] text-white md:text-[56px]">
          Send an <span className="text-gold">enquiry</span>
        </h1>
        <p className="max-w-xl text-lg text-text-muted">
          Questions about bookings, collaborations, or joining the crew? Drop us a message below and we&apos;ll get
          back to you.
        </p>
      </div>

      <Suspense fallback={<ContactSkeleton />}>
        <ContactFormLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ContactFormLoader({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
  const params = await searchParams;
  return <ContactForm initialTopic={resolveContactTopic(params.topic)} />;
}

function ContactSkeleton() {
  return <div aria-hidden="true" className="h-120 rounded-2xl border border-border bg-surface motion-safe:animate-pulse" />;
}
