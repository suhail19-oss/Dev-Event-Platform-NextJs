import { NextResponse } from "next/server";
import mongoose from "mongoose";
import Booking from "@/database/booking.model";
import Event from "@/database/event.model";
import { connectDB } from "@/lib/mongodb";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function POST(request: Request, { params }: RouteContext) {
  const { slug } = await params;
  if (!slug || slug.length > 100 || !SLUG_PATTERN.test(slug)) {
    return NextResponse.json(
      { message: "A valid event slug is required" },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("email" in body) ||
    typeof body.email !== "string" ||
    body.email.length > 254 ||
    !EMAIL_PATTERN.test(body.email.trim())
  ) {
    return NextResponse.json(
      { message: "Please provide a valid email address" },
      { status: 400 },
    );
  }

  try {
    await connectDB();
  } catch (error) {
    console.error("Booking database connection failed:", error);
    return NextResponse.json(
      { message: "Booking service is unavailable" },
      { status: 503 },
    );
  }

  try {
    const event = await Event.findOne({ slug }).select("_id");
    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    await Booking.create({
      eventId: event._id,
      email: body.email.trim().toLowerCase(),
    });

    return NextResponse.json(
      { message: "Your spot is booked" },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "This email is already booked for this event" },
        { status: 409 },
      );
    }

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        { message: "Please provide a valid email address" },
        { status: 400 },
      );
    }

    console.error("Event booking failed:", error);
    return NextResponse.json(
      { message: "Unable to book your spot right now" },
      { status: 500 },
    );
  }
}
