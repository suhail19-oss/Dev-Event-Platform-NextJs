import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";

async function FeaturedEvents() {
  await connection();
  await connectDB();

  const events = await Event.find()
    .select("slug title image location date time")
    .sort({ createdAt: -1 })
    .lean();

  return (
    <ul className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {events.length > 0 ? (
        events.map((event) => (
          <li key={event._id.toString()} className="h-full">
            <EventCard
              title={event.title}
              slug={event.slug}
              image={event.image}
              location={event.location}
              date={event.date}
              time={event.time}
            />
          </li>
        ))
      ) : (
        <li className="col-span-full text-sm text-muted-foreground">
          No events are available yet.
        </li>
      )}
    </ul>
  );
}

function FeaturedEventsFallback() {
  return (
    <ul
      aria-label="Loading featured events"
      aria-busy="true"
      className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <li
          key={index}
          aria-hidden="true"
          className="overflow-hidden rounded-2xl border border-white/10 bg-dark-100"
        >
          <div className="aspect-[16/10] animate-pulse bg-white/[0.05]" />
          <div className="space-y-4 p-5">
            <div className="h-6 w-3/4 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.05]" />
          </div>
        </li>
      ))}
    </ul>
  );
}

const Page = () => {
  return (
    <div id="home" className="relative w-full overflow-hidden">
      {/* Background Effects */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Teal Glow */}
        <div className="absolute left-1/2 top-0 h-[450px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[150px]" />

        {/* Purple Glow */}
        <div className="absolute right-0 top-[400px] h-[350px] w-[350px] rounded-full bg-purple-600/[0.07] blur-[140px]" />

        {/* Blue Glow */}
        <div className="absolute left-0 top-[600px] h-[300px] w-[300px] rounded-full bg-blue-500/[0.04] blur-[120px]" />
      </div>

      {/* ================= HERO SECTION ================= */}

      <section
        aria-labelledby="hero-heading"
        className="relative flex min-h-[80svh] w-full flex-col items-center justify-center px-5 py-20 sm:px-8 lg:py-24"
      >
        <div className="mx-auto flex w-full max-w-[1400px] flex-col items-center text-center">
          {/* Badge */}
          <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 backdrop-blur-xl">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
            </span>

            <span className="text-sm font-medium text-white/70">
              Discover. Connect. Build.
            </span>
          </div>

          {/* Main Heading */}
          <h1
            id="hero-heading"
            className="w-full text-balance text-4xl font-extrabold leading-[1.12] tracking-[-0.04em] text-white sm:text-5xl md:text-7xl lg:text-[5.5rem]"
          >
            <span className="block">The Hub for Every</span>

            <span className="mt-2 block">
              <span className="bg-linear-to-r from-blue-400 via-purple-500 to-primary bg-clip-text text-transparent">
                Dev Event
              </span>{" "}
              <span>You Can&apos;t Miss</span>
            </span>
          </h1>

          {/* Description */}
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg md:text-xl">
            Hackathons, meetups, and conferences — all in one place. Discover
            exciting events, connect with developers, and take your tech journey
            to the next level.
          </p>

          {/* CTA Buttons */}
          <ExploreBtn />
        </div>
      </section>

      {/* ================= SECTION DIVIDER ================= */}

      <div className="relative mx-auto h-px w-[90%] max-w-7xl bg-linear-to-r from-transparent via-white/15 to-transparent" />

      {/* ================= FEATURED EVENTS ================= */}

      <section
        id="events"
        aria-labelledby="featured-events-heading"
        className="relative mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8 lg:py-24"
      >
        {/* Section Header */}
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-px w-8 bg-primary" />

              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Discover What&apos;s Next
              </span>
            </div>

            <h2
              id="featured-events-heading"
              className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Featured Events
              <span className="text-primary">.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Explore exciting hackathons, conferences, and meetups curated for
              the developer community.
            </p>
          </div>

          {/* View All Events */}
          <Link
            href="/events"
            className="group flex w-fit shrink-0 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition-all duration-300 hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
          >
            View All Events
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Events Grid */}
        <Suspense fallback={<FeaturedEventsFallback />}>
          <FeaturedEvents />
        </Suspense>
      </section>
    </div>
  );
};

export default Page;
