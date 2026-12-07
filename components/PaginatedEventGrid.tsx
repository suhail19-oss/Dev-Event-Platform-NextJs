"use client";

import { useState } from "react";
import EventCard from "@/components/EventCard";
import {
  EVENTS_PAGE_SIZE,
  type EventsPage,
  type PaginatedEvent,
} from "@/lib/event-pagination.types";

interface Props {
  initialEvents: PaginatedEvent[];
  initialHasMore: boolean;
}

function isPaginatedEvent(value: unknown): value is PaginatedEvent {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return (
    "slug" in value &&
    typeof value.slug === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "image" in value &&
    typeof value.image === "string" &&
    "location" in value &&
    typeof value.location === "string" &&
    "date" in value &&
    typeof value.date === "string" &&
    "time" in value &&
    typeof value.time === "string"
  );
}

function isEventsPage(value: unknown): value is EventsPage {
  return (
    typeof value === "object" &&
    value !== null &&
    "events" in value &&
    Array.isArray(value.events) &&
    value.events.every(isPaginatedEvent) &&
    "page" in value &&
    typeof value.page === "number" &&
    "hasMore" in value &&
    typeof value.hasMore === "boolean"
  );
}

function getResponseMessage(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return "Could not load more events. Please try again.";
}

export default function PaginatedEventGrid({
  initialEvents,
  initialHasMore,
}: Props) {
  const [events, setEvents] = useState(initialEvents);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadMoreEvents() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await fetch(`/api/events?page=${page + 1}`);
      const payload: unknown = await response.json();

      if (!response.ok) {
        throw new Error(getResponseMessage(payload));
      }

      if (!isEventsPage(payload) || payload.page !== page + 1) {
        throw new Error("The server returned an invalid events response.");
      }

      setEvents((currentEvents) => [...currentEvents, ...payload.events]);
      setPage(payload.page);
      setHasMore(payload.hasMore);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not load more events. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <ul className="grid list-none grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
        {events.map((event) => (
          <li key={event.slug} className="h-full">
            <EventCard {...event} />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="mt-10 flex flex-col items-center gap-3">
          {errorMessage && (
            <p role="alert" className="text-sm text-red-300">
              {errorMessage}
            </p>
          )}
          <button
            type="button"
            onClick={loadMoreEvents}
            disabled={isLoading}
            className="inline-flex min-w-44 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 px-6 py-3 text-sm font-semibold text-primary transition hover:border-primary/60 hover:bg-primary/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Loading events..." : `Load ${EVENTS_PAGE_SIZE} more`}
          </button>
          <p aria-live="polite" className="text-xs text-muted-foreground">
            Showing {events.length} events
          </p>
        </div>
      )}
    </>
  );
}
