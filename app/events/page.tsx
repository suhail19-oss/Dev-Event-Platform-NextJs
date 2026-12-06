import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import EventCard from "@/components/EventCard";
import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";

async function EventsList() {
  await connection();
  await connectDB();

  const events = await Event.find()
    .select("slug title image location date time")
    .sort({ createdAt: -1 })
    .lean();

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-dark-100 px-6 py-12 text-center">
        <h2 className="text-xl font-semibold text-white">No events yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Be the first to share an event with the community.
        </p>
        <Link
          href="/create-event"
          className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
        >
          Create an event
        </Link>
      </div>
    );
  }

  return (
    <ul className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {events.map((event) => (
        <li key={event._id.toString()} className="h-full">
          <EventCard
            slug={event.slug}
            title={event.title}
            image={event.image}
            location={event.location}
            date={event.date}
            time={event.time}
          />
        </li>
      ))}
    </ul>
  );
}

function EventsListFallback() {
  return (
    <ul
      aria-label="Loading events"
      aria-busy="true"
      className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
    >
      {[0, 1, 2].map((item) => (
        <li
          key={item}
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

export default function EventsPage() {
  return (
    <div className="relative min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[150px]" />
        <div className="absolute right-0 top-[500px] h-[350px] w-[350px] rounded-full bg-purple-600/[0.05] blur-[140px]" />
      </div>

      <section className="relative mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Discover what&apos;s next
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Explore Events<span className="text-primary">.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Find your next hackathon, meetup, or conference and connect with
              the developer community.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90"
          >
            Create an event
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <Suspense fallback={<EventsListFallback />}>
          <EventsList />
        </Suspense>
      </section>
    </div>
  );
}
