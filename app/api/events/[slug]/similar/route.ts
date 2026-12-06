import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  if (!slug || slug.length > 100 || !SLUG_PATTERN.test(slug)) {
    return NextResponse.json(
      { message: "A valid event slug is required" },
      { status: 400 },
    );
  }

  try {
    await connectDB();

    const event = await Event.findOne({ slug })
      .select("mode tags")
      .lean();

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    const matchingCriteria = [];
    if (event.tags.length > 0) {
      matchingCriteria.push({ tags: { $in: event.tags } });
    }
    if (event.mode) {
      matchingCriteria.push({ mode: event.mode });
    }

    if (matchingCriteria.length === 0) {
      return NextResponse.json({ events: [] }, { status: 200 });
    }

    const events = await Event.find({
      slug: { $ne: slug },
      $or: matchingCriteria,
    })
      .select("slug title image location date time")
      .sort({ createdAt: -1 })
      .limit(3)
      .lean();

    return NextResponse.json({ events }, { status: 200 });
  } catch (error) {
    console.error("Similar events fetch failed:", error);
    return NextResponse.json(
      { message: "Failed to fetch similar events" },
      { status: 500 },
    );
  }
}
