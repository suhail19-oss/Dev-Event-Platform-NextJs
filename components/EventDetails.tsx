"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  CalendarDays,
  Clock3,
  Globe2,
  MapPin,
  Tag,
  UserRound,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { use, useEffect, useState, type FormEvent } from "react";
import EventCard from "@/components/EventCard";

type EventDetailsData = {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
};

type SimilarEvent = Pick<
  EventDetailsData,
  "slug" | "title" | "image" | "location" | "date" | "time"
>;

type EventLoadState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ready"; event: EventDetailsData };

type EventDetailsProps = {
  params: Promise<{ slug: string }>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isEventDetails(value: unknown): value is EventDetailsData {
  if (!isRecord(value)) {
    return false;
  }

  const textFields = [
    "title",
    "slug",
    "description",
    "overview",
    "image",
    "venue",
    "location",
    "date",
    "time",
    "mode",
    "audience",
    "organizer",
  ];

  return (
    textFields.every((field) => typeof value[field] === "string") &&
    Array.isArray(value.agenda) &&
    value.agenda.every((item: unknown) => typeof item === "string") &&
    Array.isArray(value.tags) &&
    value.tags.every((item: unknown) => typeof item === "string")
  );
}

function isEventResponse(
  value: unknown,
): value is { event: EventDetailsData } {
  return isRecord(value) && isEventDetails(value.event);
}

function isSimilarEventsResponse(
  value: unknown,
): value is { events: SimilarEvent[] } {
  return (
    isRecord(value) &&
    Array.isArray(value.events) &&
    value.events.every(
      (event) =>
        isRecord(event) &&
        ["slug", "title", "image", "location", "date", "time"].every(
          (field) => typeof event[field] === "string",
        ),
    )
  );
}

function EventDetailSkeleton() {
  return (
    <div
      aria-label="Loading event details"
      aria-busy="true"
      className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]"
    >
      <div className="space-y-8">
        <div className="aspect-[16/9] animate-pulse rounded-3xl border border-white/10 bg-dark-100" />
        <div className="space-y-4">
          <div className="h-10 w-3/4 animate-pulse rounded bg-white/[0.06]" />
          <div className="h-5 w-full animate-pulse rounded bg-white/[0.06]" />
          <div className="h-5 w-2/3 animate-pulse rounded bg-white/[0.06]" />
        </div>
      </div>
      <div className="space-y-4 rounded-2xl border border-white/10 bg-dark-100 p-6">
        <div className="h-6 w-1/2 animate-pulse rounded bg-white/[0.06]" />
        <div className="h-14 animate-pulse rounded-xl bg-white/[0.06]" />
        <div className="h-14 animate-pulse rounded-xl bg-white/[0.06]" />
        <div className="h-14 animate-pulse rounded-xl bg-white/[0.06]" />
      </div>
    </div>
  );
}

export function EventDetailsLoading() {
  return (
    <div className="relative min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[150px]" />
      </div>
      <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <div className="mb-8 h-5 w-36 animate-pulse rounded bg-white/[0.06]" />
        <EventDetailSkeleton />
      </div>
    </div>
  );
}

function EventStatus({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-dark-100 px-6 py-12 text-center sm:px-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        DevEvent
      </p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
        {title}
      </h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
        {message}
      </p>
      <Link
        href="/#events"
        className="mt-7 inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/20"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        Back to events
      </Link>
    </div>
  );
}

function EventInfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/[0.08] text-primary">
        <Icon aria-hidden="true" size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-white/45">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium leading-relaxed text-white">
          {value}
        </p>
      </div>
    </div>
  );
}

function BookingForm({ slug }: { slug: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<
    | { kind: "idle" | "submitting" }
    | { kind: "success"; message: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ kind: "submitting" });

    try {
      const response = await fetch(
        `/api/events/${encodeURIComponent(slug)}/bookings`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const payload: unknown = await response.json();
      const message =
        isRecord(payload) && typeof payload.message === "string"
          ? payload.message
          : "Unable to book your spot right now";

      if (!response.ok) {
        setStatus({ kind: "error", message });
        return;
      }

      setStatus({ kind: "success", message });
      setEmail("");
    } catch (error) {
      console.error("Event booking request failed:", error);
      setStatus({
        kind: "error",
        message: "Unable to book your spot right now. Please try again.",
      });
    }
  }

  return (
    <div className="mt-7 border-t border-white/[0.08] pt-6">
      <h3 className="text-base font-semibold text-white">Book your spot</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Enter your email to reserve a place at this event.
      </p>
      <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor="booking-email">
          Email address
        </label>
        <input
          id="booking-email"
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          disabled={status.kind === "submitting"}
          className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={status.kind === "submitting"}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status.kind === "submitting" ? "Booking..." : "Book your spot"}
        </button>
      </form>

      {status.kind === "success" && (
        <p
          role="status"
          className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-primary"
        >
          <CheckCircle2 aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
          {status.message}
        </p>
      )}
      {status.kind === "error" && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-red-300"
        >
          <XCircle aria-hidden="true" size={17} className="mt-0.5 shrink-0" />
          {status.message}
        </p>
      )}
    </div>
  );
}

function EventDetailsContent({ event }: { event: EventDetailsData }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,0.8fr)]">
      <div className="min-w-0 space-y-8">
        <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-white/10 bg-dark-100">
          <Image
            src={event.image}
            alt={event.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 65vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute bottom-5 left-5 rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-semibold capitalize text-white backdrop-blur-md">
            {event.mode} event
          </span>
        </div>

        <section>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {event.location}
          </p>
          <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {event.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {event.description}
          </p>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white sm:text-2xl">
            About this event
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-7 text-light-200 sm:text-base">
            {event.overview}
          </p>
        </section>

        {event.agenda.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-white sm:text-2xl">
              What to expect
            </h2>
            <ul className="mt-5 list-none space-y-3">
              {event.agenda.map((item, index) => (
                <li
                  key={`${index}-${item}`}
                  className="flex items-start gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3 text-sm leading-relaxed text-light-200"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className="h-fit rounded-2xl border border-white/10 bg-dark-100 p-6 sm:p-7">
        <h2 className="text-lg font-bold text-white">Event details</h2>
        <div className="mt-6 space-y-5">
          <EventInfoItem
            icon={CalendarDays}
            label="Date"
            value={event.date}
          />
          <EventInfoItem icon={Clock3} label="Time" value={event.time} />
          <EventInfoItem
            icon={MapPin}
            label="Venue"
            value={`${event.venue}, ${event.location}`}
          />
          <EventInfoItem
            icon={Globe2}
            label="Format"
            value={event.mode}
          />
          <EventInfoItem
            icon={Users}
            label="Audience"
            value={event.audience}
          />
          <EventInfoItem
            icon={UserRound}
            label="Organizer"
            value={event.organizer}
          />
        </div>

        {event.tags.length > 0 && (
          <div className="mt-7 border-t border-white/[0.08] pt-6">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
              <Tag aria-hidden="true" size={15} className="text-primary" />
              Topics
            </h3>
            <ul className="mt-3 flex list-none flex-wrap gap-2">
              {event.tags.map((tag, index) => (
                <li
                  key={`${tag}-${index}`}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-light-200"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        )}

        <BookingForm slug={event.slug} />
      </aside>
    </div>
  );
}

function SimilarEventsSection({
  events,
  loading,
}: {
  events: SimilarEvent[];
  loading: boolean;
}) {
  if (!loading && events.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t border-white/[0.08] pt-12">
      <div className="mb-7">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Keep exploring
        </p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Similar events
        </h2>
      </div>

      {loading ? (
        <div
          aria-label="Loading similar events"
          aria-busy="true"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="aspect-[16/10] animate-pulse rounded-2xl border border-white/10 bg-dark-100"
            />
          ))}
        </div>
      ) : (
        <ul className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {events.map((event) => (
            <li key={event.slug} className="h-full">
              <EventCard {...event} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function EventDetails({ params }: EventDetailsProps) {
  const { slug } = use(params);
  const [state, setState] = useState<EventLoadState>({ status: "loading" });
  const [similarResult, setSimilarResult] = useState<{
    slug: string;
    events: SimilarEvent[];
    loading: boolean;
  }>({ slug, events: [], loading: true });

  useEffect(() => {
    const controller = new AbortController();

    async function loadEvent() {
      setState({ status: "loading" });

      try {
        const response = await fetch(
          `/api/events/${encodeURIComponent(slug)}`,
          { signal: controller.signal },
        );

        if (response.status === 404) {
          setState({ status: "not-found" });
          return;
        }

        if (!response.ok) {
          throw new Error(`Event request failed with status ${response.status}`);
        }

        const payload: unknown = await response.json();
        if (!isEventResponse(payload)) {
          throw new Error("The event API returned an invalid response");
        }

        setState({ status: "ready", event: payload.event });

        try {
          const similarResponse = await fetch(
            `/api/events/${encodeURIComponent(slug)}/similar`,
            { signal: controller.signal },
          );
          if (!similarResponse.ok) {
            throw new Error(
              `Similar events request failed with status ${similarResponse.status}`,
            );
          }

          const similarPayload: unknown = await similarResponse.json();
          if (!isSimilarEventsResponse(similarPayload)) {
            throw new Error("The similar events API returned an invalid response");
          }

          setSimilarResult({
            slug,
            events: similarPayload.events,
            loading: false,
          });
        } catch (error) {
          if (!controller.signal.aborted) {
            console.error("Failed to load similar events:", error);
            setSimilarResult({ slug, events: [], loading: false });
          }
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Failed to load event details:", error);
        setState({ status: "error" });
      }
    }

    void loadEvent();
    return () => controller.abort();
  }, [slug]);

  const currentSimilarResult =
    similarResult.slug === slug
      ? similarResult
      : { slug, events: [], loading: true };

  return (
    <div className="relative min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[150px]" />
        <div className="absolute right-0 top-[500px] h-[350px] w-[350px] rounded-full bg-purple-600/[0.05] blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
        <Link
          href="/#events"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-white/60 transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          Back to events
        </Link>

        {state.status === "loading" ? (
          <EventDetailSkeleton />
        ) : state.status === "not-found" ? (
          <EventStatus
            title="Event not found"
            message="This event may have been removed or the link may be incorrect."
          />
        ) : state.status === "error" ? (
          <EventStatus
            title="Unable to load this event"
            message="Please try again in a moment, or return to the events list."
          />
        ) : (
          <>
            <EventDetailsContent event={state.event} />
            <SimilarEventsSection
              events={currentSimilarResult.events}
              loading={currentSimilarResult.loading}
            />
          </>
        )}
      </div>
    </div>
  );
}
