import "server-only";

import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";
import { EVENTS_PAGE_SIZE, type EventsPage, type PaginatedEvent } from "@/lib/event-pagination.types";

export async function getEventsPage(page: number): Promise<EventsPage> {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new RangeError("Page must be a positive safe integer");
  }

  await connectDB();

  const [events, total] = await Promise.all([
    Event.find()
      .select("slug title image location date time -_id")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * EVENTS_PAGE_SIZE)
      .limit(EVENTS_PAGE_SIZE)
      .lean<PaginatedEvent[]>(),
    Event.countDocuments(),
  ]);

  return {
    events,
    page,
    hasMore: page * EVENTS_PAGE_SIZE < total,
  };
}
