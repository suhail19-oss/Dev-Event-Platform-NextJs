"use server";

import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";

export type SimilarEvent = {
  slug: string;
  title: string;
  image: string;
  location: string;
  date: string;
  time: string;
};

export async function getSimilarEventsBySlug(
  slug: string,
): Promise<SimilarEvent[]> {
  await connectDB();

  const event = await Event.findOne({ slug }).select("tags").lean();
  if (!event?.tags?.length) {
    return [];
  }

  return Event.find({
    slug: { $ne: slug },
    tags: { $in: event.tags },
  })
    .select("slug title image location date time -_id")
    .sort({ createdAt: -1 })
    .limit(3)
    .lean<SimilarEvent[]>();
}
