import Link from "next/link";
import { BookingActions } from "@/components/admin/booking-actions";
import { CloseOffPanel } from "@/components/admin/close-off-panel";
import { NewBookingDialog } from "@/components/admin/new-booking-dialog";
import { BanIcon, CalendarIcon, ChevronDownIcon } from "@/components/icons";
import { dashboardHref, type AdminBooking, type DashboardData } from "@/lib/admin/dashboard";
import { coversWindow, describeDay, inputTime, openingWindow, shortTime, timeLabel } from "@/lib/admin/time";
import { initials, type Barber } from "@/lib/data";

/** The admin dashboard, laid out like Admin.dc.html on the approved canvas. */
export function Dashboard({ data }: { data: DashboardData }) {
  return (
    <>
      <Greeting data={data} />
      <Performance data={data} />
      <StatTiles data={data} />
      <BarberCards data={data} />
      <WeekCalendar data={data} />
      <CloseOff data={data} />
    </>
  );
}

const tileLabel = "text-xs tracking-[0.08em] text-text-subtle uppercase";
const tileNumber = "font-display text-4xl leading-tight";

function Greeting({ data }: { data: DashboardData }) {
  const { catalog, today, now } = data;
  return (
    <div id="today" className="mb-8 flex scroll-mt-6 flex-wrap items-end justify-between gap-6">
      <div>
        <p className="eyebrow mb-1">{data.todayLabel}</p>
        <h1 className="display text-[36px] text-white md:text-[44px]">Kia ora, team</h1>
      </div>
      <div className="flex flex-wrap gap-3">
        <a href="#calendar" className="btn btn-ghost px-5.5 tracking-[0.08em]">
          Full calendar
        </a>
        <NewBookingDialog
          services={catalog.services}
          barbers={catalog.barbers}
          today={today}
          defaultTime={inputTime(now)}
        />
      </div>
    </div>
  );
}

/** "▲ 18%" style change against last week. */
function Change({ now, before }: { now: number; before: number }) {
  if (now === before) return <span className="text-[13px] font-semibold text-text-subtle">Same as last week</span>;
  const up = now > before;
  const amount = before === 0 ? "from 0" : `${Math.round((Math.abs(now - before) / before) * 100)}%`;
  return (
    <span className={`text-[13px] font-semibold ${up ? "text-success" : "text-danger"}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"} </span>
      <span className="sr-only">{up ? "Up" : "Down"} </span>
      {amount}
    </span>
  );
}

/** "▲ 0.4 pts" style change for a percentage. */
function PointsChange({ now, before }: { now: number; before: number }) {
  const diff = Math.round((now - before) * 10) / 10;
  if (diff === 0) return <span className="text-[13px] font-semibold text-text-subtle">Same as last week</span>;
  const up = diff > 0;
  return (
    <span className={`text-[13px] font-semibold ${up ? "text-success" : "text-danger"}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"} </span>
      <span className="sr-only">{up ? "Up" : "Down"} </span>
      {Math.abs(diff)} pts
    </span>
  );
}

/** Share of visits that ended in an online booking, as a percentage. */
const conversion = (bookings: number, visits: number) => (visits === 0 ? 0 : (bookings / visits) * 100);

const PAGE_NAMES: Record<string, string> = {
  "/": "Home",
  "/book": "Book Online",
  "/book/confirmed": "Booking confirmed",
  "/events": "Events",
  "/opportunities": "Opportunities",
};

const SOURCE_NAMES: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  google: "Google",
  bing: "Bing",
  duckduckgo: "DuckDuckGo",
  tiktok: "TikTok",
};

/** "Google, Facebook and direct visits" */
function listSources(sources: string[]) {
  const names = sources.map((source) => (source === "direct" ? "direct visits" : (SOURCE_NAMES[source] ?? source)));
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** Seven small bars, one per day. Today's bar is gold. */
function DailyBars({ daily }: { daily: { date: string; visits: number }[] }) {
  const max = Math.max(1, ...daily.map((day) => day.visits));
  const first = daily[0]?.visits ?? 0;
  const last = daily[daily.length - 1]?.visits ?? 0;
  return (
    <svg
      width="122"
      height="48"
      viewBox="0 0 122 48"
      role="img"
      aria-label={`Daily visits over the last 7 days, from ${first} to ${last} today`}
      className="mt-1.5"
    >
      {daily.map((day, i) => {
        const height = Math.max(4, Math.round((day.visits / max) * 44));
        return (
          <rect
            key={day.date}
            x={i * 18}
            y={48 - height}
            width="12"
            height={height}
            rx="3"
            className={i === daily.length - 1 ? "fill-gold" : "fill-border-strong"}
          />
        );
      })}
    </svg>
  );
}

function PerformanceTile({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border border-border bg-surface p-5">
      <div className={tileLabel}>{label}</div>
      {children}
    </div>
  );
}

function Performance({ data }: { data: DashboardData }) {
  const { onlineLast7, onlinePrev7 } = data.stats;
  const analytics = data.analytics;
  const rateNow = analytics ? conversion(onlineLast7, analytics.visitsLast7) : 0;
  const rateBefore = analytics ? conversion(onlinePrev7, analytics.visitsPrev7) : 0;

  return (
    <section aria-labelledby="performance-title" className="mb-8">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="performance-title" className="display text-xl text-text">
          Website <span className="text-gold">performance</span>
        </h2>
        <span className="text-[13px] text-text-faint">Last 7 days</span>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
        {analytics && (
          <>
            <PerformanceTile label="Website visits">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className={`${tileNumber} text-text`}>{analytics.visitsLast7.toLocaleString("en-NZ")}</span>
                <Change now={analytics.visitsLast7} before={analytics.visitsPrev7} />
              </div>
              <div className="text-xs text-text-faint">vs last week ({analytics.visitsPrev7.toLocaleString("en-NZ")})</div>
              <DailyBars daily={analytics.daily} />
            </PerformanceTile>
            <PerformanceTile label="Page views">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className={`${tileNumber} text-text`}>{analytics.viewsLast7.toLocaleString("en-NZ")}</span>
                <Change now={analytics.viewsLast7} before={analytics.viewsPrev7} />
              </div>
              <div className="text-xs text-text-faint">vs last week ({analytics.viewsPrev7.toLocaleString("en-NZ")})</div>
            </PerformanceTile>
          </>
        )}
        <PerformanceTile label="Online bookings">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className={`${tileNumber} text-text`}>{onlineLast7}</span>
            <Change now={onlineLast7} before={onlinePrev7} />
          </div>
          <div className="text-xs text-text-faint">vs last week ({onlinePrev7})</div>
        </PerformanceTile>
        {analytics && (
          <PerformanceTile label="Visit → booking">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className={`${tileNumber} text-text`}>{analytics.visitsLast7 === 0 ? "–" : `${rateNow.toFixed(1)}%`}</span>
              {analytics.visitsLast7 > 0 && analytics.visitsPrev7 > 0 && <PointsChange now={rateNow} before={rateBefore} />}
            </div>
            <div className="text-xs text-text-faint">Online bookings per visit</div>
          </PerformanceTile>
        )}
      </div>
      {analytics ? (
        analytics.topPages.length > 0 && (
          <p className="mt-2.5 text-[13px] text-text-faint">
            Top pages: {analytics.topPages.map((page) => PAGE_NAMES[page.path] ?? page.path).join(" · ")}.
            {analytics.topSources.length > 0 && <> Most visitors come from {listSources(analytics.topSources.map((s) => s.source))}.</>}
          </p>
        )
      ) : (
        <p className="mt-2.5 text-[13px] text-text-faint">Website visit numbers could not be loaded just now. Bookings are not affected.</p>
      )}
    </section>
  );
}

function StatTiles({ data }: { data: DashboardData }) {
  const { bookingsToday, stillToCome, thisWeek, cancellationsWeek } = data.stats;
  const tiles = [
    { label: "Bookings today", value: bookingsToday, gold: false },
    { label: "Still to come", value: stillToCome, gold: true },
    { label: "This week", value: thisWeek, gold: false },
    { label: "Cancellations this week", value: cancellationsWeek, gold: false },
  ];
  return (
    <dl className="mb-10 grid grid-cols-2 gap-4 xl:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="flex flex-col-reverse rounded-2xl border border-border bg-surface p-5">
          <dd className={`${tileNumber} ${tile.gold ? "text-gold" : "text-text"}`}>{tile.value}</dd>
          <dt className={tileLabel}>{tile.label}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Status label for one of today's bookings. */
function statusTag(booking: AdminBooking, isNext: boolean, now: number) {
  if (booking.status === "done") return <span className="text-xs font-semibold tracking-[0.08em] text-text-faint uppercase">Done</span>;
  if (booking.status === "no_show") return <span className="text-xs font-semibold tracking-[0.08em] text-danger uppercase">No-show</span>;
  const start = new Date(booking.start).getTime();
  const end = new Date(booking.end).getTime();
  if (start <= now && now < end) return <GoldTag>In the chair</GoldTag>;
  if (end <= now) return <span className="text-xs font-semibold tracking-[0.08em] text-text-subtle uppercase">Not marked</span>;
  if (isNext) return <GoldTag>Next</GoldTag>;
  return <span className="text-xs font-semibold tracking-[0.08em] text-text-muted uppercase">Upcoming</span>;
}

function GoldTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-semibold tracking-[0.08em] whitespace-nowrap text-ink uppercase">
      {children}
    </span>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-gold bg-surface-2 font-display text-[22px] text-gold"
    >
      {initials(name)}
    </span>
  );
}

function workingLine(barber: Barber, data: DashboardData): { working: boolean; text: string } {
  const window = openingWindow(data.today, data.catalog.hoursByBarber[barber.id]);
  if (!window) return { working: false, text: "Day off today" };
  const closed = data.blocks.filter((block) => block.barberId === barber.id);
  if (coversWindow(closed, window)) return { working: false, text: "Closed off all day" };
  const short = (date: Date) => timeLabel(date).replace(":00", "");
  return { working: true, text: `Working today · ${short(window.start)}–${short(window.end)}` };
}

function BarberCards({ data }: { data: DashboardData }) {
  const now = new Date(data.now).getTime();
  const todayInfo = describeDay(data.today);
  const todayShort = `${todayInfo.weekday} ${todayInfo.dayMonth}`;

  return (
    <section aria-labelledby="bookings-title" className="mb-16">
      <h2 id="bookings-title" className="display mb-4 text-2xl text-text">
        Your bookings
      </h2>
      <div className="grid items-start gap-5 xl:grid-cols-2 2xl:grid-cols-3">
        {data.catalog.barbers.map((barber) => {
          const bookings = data.todayBookings.filter((item) => item.barberId === barber.id);
          const toCome = bookings.filter((item) => item.status === "booked" && new Date(item.start).getTime() > now);
          const next = bookings.find((item) => item.status === "booked" && new Date(item.start).getTime() > now);
          const line = workingLine(barber, data);
          return (
            <article
              key={barber.id}
              aria-labelledby={`barber-${barber.id}`}
              className="flex max-w-160 flex-col gap-5 rounded-2xl border border-border bg-surface p-6 md:p-7"
            >
              <div className="flex items-center gap-4">
                <Avatar name={barber.name} />
                <div>
                  <h3 id={`barber-${barber.id}`} className="display text-2xl text-text">
                    {barber.name}
                  </h3>
                  <p className="flex items-center gap-1.5 text-sm text-text-subtle">
                    <span
                      aria-hidden="true"
                      className={`inline-block size-2 rounded-full ${line.working ? "bg-success" : "bg-border-strong"}`}
                    />
                    {line.text}
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-3">
                <div className="flex flex-col-reverse rounded-xl bg-bg p-3.5">
                  <dd className="font-display text-[28px] leading-tight text-text">{bookings.length}</dd>
                  <dt className={tileLabel}>Today</dt>
                </div>
                <div className="flex flex-col-reverse rounded-xl bg-bg p-3.5">
                  <dd className="font-display text-[28px] leading-tight text-gold">{toCome.length}</dd>
                  <dt className={tileLabel}>Still to come</dt>
                </div>
              </dl>

              <details open className="admin-drop rounded-xl border border-border px-4">
                <summary className="flex min-h-13 items-center justify-between gap-3 font-semibold text-text">
                  Today&apos;s bookings · {todayShort} ({bookings.length})
                  <ChevronDownIcon size={18} className="chevron shrink-0 text-gold" />
                </summary>
                {bookings.length === 0 ? (
                  <p className="border-t border-divider py-4 text-sm text-text-subtle">No bookings today yet.</p>
                ) : (
                  <ul className="pb-1.5">
                    {bookings.map((booking) => (
                      <li
                        key={booking.id}
                        className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 border-t border-divider py-3.5 sm:grid-cols-[72px_minmax(0,1fr)_auto]"
                      >
                        <span className="font-display text-base text-text uppercase">{timeLabel(booking.start)}</span>
                        <span className="min-w-0">
                          <strong className="block font-semibold text-text">{booking.customerName}</strong>
                          <span className="text-[13px] text-text-subtle">
                            {booking.serviceName}
                            {booking.source !== "online" && ` · ${booking.source === "phone" ? "Phone" : "Walk-in"}`}
                          </span>
                          {booking.phone && (
                            <a href={`tel:${booking.phone}`} className="link-gold block text-[13px]">
                              {booking.phone}
                            </a>
                          )}
                          {booking.notes && <span className="block text-[13px] text-text-muted">“{booking.notes}”</span>}
                        </span>
                        {statusTag(booking, booking.id === next?.id, now)}
                        <div className="col-span-3 sm:col-span-2 sm:col-start-2">
                          <BookingActions bookingId={booking.id} status={booking.status} customer={booking.customerName} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </details>

              <div className="flex flex-col gap-3 sm:flex-row">
                <a href="#calendar" className="btn btn-ghost flex-1 px-5 tracking-[0.08em]">
                  <CalendarIcon size={16} strokeWidth={1.8} />
                  View calendar
                </a>
                <Link
                  href={dashboardHref(data.view, { barber: data.catalog.barbers.length > 1 ? barber.id : null, day: data.today }, "block")}
                  className="btn flex-1 border-border-strong px-5 tracking-[0.08em] text-text-body hover:border-gold hover:bg-gold hover:text-ink"
                >
                  <BanIcon size={16} />
                  Close off time
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function WeekCalendar({ data }: { data: DashboardData }) {
  const { week, view, catalog } = data;
  const barberById = new Map(catalog.barbers.map((barber) => [barber.id, barber]));
  const shownBarbers = view.barber ? catalog.barbers.filter((barber) => barber.id === view.barber) : catalog.barbers;

  return (
    <section id="calendar" aria-labelledby="calendar-title" className="scroll-mt-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="calendar-title" className="display text-[28px] text-text md:text-[32px]">
            Upcoming <span className="text-gold">bookings</span>
          </h2>
          <p className="mt-1 text-sm text-text-subtle">
            {week.relative ? `${week.relative} · ` : ""}
            {week.label}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={dashboardHref(view, { week: week.previous }, "calendar")}
            aria-label="Previous week"
            className="flex size-11 items-center justify-center rounded-full border border-border bg-surface text-lg text-text hover:border-gold"
          >
            <span aria-hidden="true">‹</span>
          </Link>
          <Link
            href={dashboardHref(view, { week: week.next }, "calendar")}
            aria-label="Next week"
            className="flex size-11 items-center justify-center rounded-full border border-border bg-surface text-lg text-text hover:border-gold"
          >
            <span aria-hidden="true">›</span>
          </Link>
          {week.relative !== "This week" && (
            <Link
              href={dashboardHref(view, { week: data.today }, "calendar")}
              className="link-gold flex min-h-11 items-center px-2 text-sm font-semibold"
            >
              This week
            </Link>
          )}
          {catalog.barbers.length > 1 && (
            <form action="/admin#calendar" className="ml-2 flex items-center gap-2 text-sm text-text-subtle">
              <input type="hidden" name="week" value={view.week} />
              <input type="hidden" name="day" value={view.day} />
              <label htmlFor="barber-filter">Barber</label>
              <select
                id="barber-filter"
                name="barber"
                defaultValue={view.barber ?? ""}
                className="min-h-11 rounded-full border border-border bg-surface px-4 text-text"
              >
                <option value="">All barbers</option>
                {catalog.barbers.map((barber) => (
                  <option key={barber.id} value={barber.id}>
                    {barber.name}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn-ghost min-h-11 px-4">
                Show
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="-mx-5 overflow-x-auto px-5 pb-2 md:mx-0 md:px-0">
        <ol className="grid grid-cols-[repeat(7,160px)] gap-3 xl:grid-cols-7">
          {week.days.map((day) => {
            const bookings = data.weekBookings.filter((item) => item.date === day.date);
            const windows = shownBarbers
              .map((barber) => ({ barber, window: openingWindow(day.date, catalog.hoursByBarber[barber.id]) }))
              .filter((entry) => entry.window !== null);
            const shopClosed = windows.length === 0;
            const closedAllDay =
              !shopClosed &&
              windows.every(({ barber, window }) =>
                coversWindow(
                  data.blocks.filter((block) => block.barberId === barber.id),
                  window!,
                ),
              );
            // Closed-off time inside opening hours, trimmed to the day.
            const closures = shopClosed || closedAllDay
              ? []
              : data.blocks.flatMap((block) => {
                  const entry = windows.find((item) => item.barber.id === block.barberId);
                  if (!entry?.window) return [];
                  const start = Math.max(new Date(block.start).getTime(), entry.window.start.getTime());
                  const end = Math.min(new Date(block.end).getTime(), entry.window.end.getTime());
                  return start < end ? [{ ...block, start: new Date(start).toISOString(), end: new Date(end).toISOString() }] : [];
                });
            const items = [
              ...bookings.map((booking) => ({ kind: "booking" as const, start: booking.start, booking })),
              ...closures.map((block) => ({ kind: "closed" as const, start: block.start, block })),
            ].sort((a, b) => a.start.localeCompare(b.start));
            const isToday = day.date === data.today;
            const isPicked = day.date === view.day;

            return (
              <li key={day.date}>
                <Link
                  href={dashboardHref(view, { day: day.date }, "block")}
                  title="Close off times on this day"
                  aria-label={`${day.fullLabel}: ${bookings.length} booking${bookings.length === 1 ? "" : "s"}${
                    shopClosed ? ", shop closed" : closedAllDay ? ", closed all day" : ""
                  }. Close off times on this day.`}
                  className={`group flex min-h-70 flex-col gap-2 rounded-xl border bg-surface p-3.5 transition-colors hover:border-gold ${
                    isPicked ? "border-gold" : "border-border"
                  }`}
                >
                  <div aria-hidden="true" className="border-b border-divider pb-2 text-center">
                    <div className="text-xs tracking-widest text-text-subtle uppercase">
                      {isToday ? "Today" : day.weekday}
                    </div>
                    <div className="font-display text-2xl text-text uppercase">{day.dayMonth}</div>
                    <div className="mt-0.5 text-[11px] tracking-[0.08em] text-gold uppercase">Close off times</div>
                  </div>
                  <div aria-hidden="true" className="flex flex-col gap-2">
                    {shopClosed || closedAllDay ? (
                      <div className="striped rounded-lg py-3 text-center text-[13px] text-text-faint">
                        {shopClosed ? "Shop closed" : "Closed all day"}
                      </div>
                    ) : null}
                    {items.map((item) =>
                      item.kind === "booking" ? (
                        <div
                          key={item.booking.id}
                          className="rounded-lg border-l-3 border-gold bg-surface-gold px-2.5 py-2 text-[13px]"
                        >
                          <strong className="text-text">{shortTime(item.booking.start)}</strong>
                          {catalog.barbers.length > 1 && ` · ${initials(barberById.get(item.booking.barberId)?.name ?? "")}`}
                          <div className="text-text-subtle">{item.booking.serviceName}</div>
                          <div className="truncate text-text-muted">{item.booking.customerName}</div>
                        </div>
                      ) : (
                        <div
                          key={item.block.id + item.start}
                          className="striped rounded-lg border border-dashed border-border-strong px-2.5 py-2 text-[13px] text-text-faint"
                        >
                          <strong>
                            {shortTime(item.block.start)}–{shortTime(item.block.end)}
                          </strong>{" "}
                          · Closed
                          {item.block.reason && <div className="truncate">{item.block.reason}</div>}
                        </div>
                      ),
                    )}
                    {!shopClosed && !closedAllDay && items.length === 0 && (
                      <p className="py-2 text-center text-[13px] text-text-faint">No bookings</p>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
      <p className="mt-3 text-[13px] text-text-faint">Tap a day to close off times on it.</p>
    </section>
  );
}

function CloseOff({ data }: { data: DashboardData }) {
  const { closeOff, view, catalog } = data;
  const barber = catalog.barbers.find((item) => item.id === closeOff?.barberId);

  return (
    <section id="block" aria-labelledby="block-title" className="mt-6 scroll-mt-6 rounded-2xl border border-border bg-surface p-5 md:p-8">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="block-title" className="display text-[26px] text-text">
            Close off <span className="text-gold">time</span>
          </h2>
          <p className="mt-1 max-w-150 text-sm text-text-subtle">
            Pick a day (or tap a day in the calendar above), then tap a time to close it. Tap again to reopen.
            {catalog.barbers.length > 1 && barber && ` Showing ${barber.name}; change it with the Barber filter.`}
          </p>
        </div>
        <ul aria-label="Key" className="flex flex-wrap items-center gap-3.5 text-sm text-text-subtle">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-full border border-text" />
            Open
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-3 rounded-full bg-gold" />
            Booked
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="striped size-3 rounded-full border border-border-strong" />
            Closed
          </li>
        </ul>
      </div>

      {closeOff ? (
        <>
          <div className="mb-6 flex flex-wrap items-center gap-2">
            <nav aria-label="Day to close off" className="contents">
              {closeOff.choices.map((choice) => {
                const picked = choice.date === closeOff.day.date;
                return (
                  <Link
                    key={choice.date}
                    href={dashboardHref(view, { day: choice.date }, "block")}
                    aria-current={picked ? "date" : undefined}
                    scroll={false}
                    className={`flex min-h-11 items-center rounded-full border px-4.5 text-sm font-semibold transition-colors ${
                      picked ? "border-gold bg-gold text-ink" : "border-border bg-bg text-text hover:border-gold"
                    }`}
                  >
                    {choice.label}
                  </Link>
                );
              })}
            </nav>
            <form action="/admin#block" className="flex items-center gap-2 sm:ml-2">
              <input type="hidden" name="week" value={view.week} />
              {view.barber && <input type="hidden" name="barber" value={view.barber} />}
              <label htmlFor="other-date" className="text-sm text-text-subtle">
                Other date
              </label>
              <input
                id="other-date"
                type="date"
                name="day"
                required
                defaultValue={closeOff.day.date}
                className="min-h-11 rounded-xl border border-border bg-bg px-3.5 text-text"
              />
              <button type="submit" className="btn btn-ghost min-h-11 px-4">
                Show
              </button>
            </form>
          </div>

          <CloseOffPanel
            key={`${closeOff.barberId}:${closeOff.day.date}`}
            barberId={closeOff.barberId}
            date={closeOff.day.date}
            dayLabel={closeOff.day.fullLabel}
            slots={closeOff.slots}
          />
        </>
      ) : (
        <p className="text-text-muted">Add a barber first, then you can close off their time.</p>
      )}
    </section>
  );
}
