import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import type { UploadApiResponse } from "cloudinary";
import { connectDB } from "@/lib/mongodb";
import Event from "@/database/event.model";

function getRequiredText(formData: FormData, field: string): string {
  const value = formData.get(field);

  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${field} is required`);
  }

  return value.trim();
}

function parseStringArray(formData: FormData, field: string): string[] {
  const value = formData.get(field);
  if (typeof value !== "string") {
    throw new Error(`${field} must be a JSON array of strings`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new Error(`${field} must contain valid JSON`);
  }

  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === "string")) {
    throw new Error(`${field} must be a JSON array of strings`);
  }

  return parsed;
}

function configureCloudinary(): void {
  if (!process.env.CLOUDINARY_URL) {
    throw new Error("CLOUDINARY_URL is not configured");
  }

  const config = cloudinary.config();
  if (!config.cloud_name || !config.api_key || !config.api_secret) {
    throw new Error("CLOUDINARY_URL is invalid or incomplete");
  }
}

async function uploadImage(file: File): Promise<UploadApiResponse> {
  const buffer = Buffer.from(await file.arrayBuffer());

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: "image", folder: "DevEvent" },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        if (!result) {
          reject(new Error("Cloudinary did not return an upload result"));
          return;
        }

        resolve(result);
      },
    );

    stream.end(buffer);
  });
}

function isBadEventDataError(error: unknown): error is Error {
  return (
    error instanceof mongoose.Error.ValidationError ||
    (error instanceof Error &&
      [
        "Invalid date format",
        "Invalid time values",
        "Invalid time format. Use HH:MM or HH:MM AM/PM",
      ].includes(error.message))
  );
}

export async function POST(req: NextRequest) {
  let eventData: {
    title: string;
    description: string;
    overview: string;
    venue: string;
    location: string;
    date: string;
    time: string;
    mode: string;
    audience: string;
    organizer: string;
    agenda: string[];
    tags: string[];
  };
  let imageFile: File;

  try {
    const formData = await req.formData();
    const image = formData.get("image");

    if (!(image instanceof File) || image.size === 0) {
      throw new Error("A non-empty image file is required");
    }

    if (!image.type.startsWith("image/")) {
      throw new Error("The uploaded file must be an image");
    }

    imageFile = image;
    eventData = {
      title: getRequiredText(formData, "title"),
      description: getRequiredText(formData, "description"),
      overview: getRequiredText(formData, "overview"),
      venue: getRequiredText(formData, "venue"),
      location: getRequiredText(formData, "location"),
      date: getRequiredText(formData, "date"),
      time: getRequiredText(formData, "time"),
      mode: getRequiredText(formData, "mode"),
      audience: getRequiredText(formData, "audience"),
      organizer: getRequiredText(formData, "organizer"),
      agenda: parseStringArray(formData, "agenda"),
      tags: parseStringArray(formData, "tags"),
    };
  } catch (error) {
    return NextResponse.json(
      {
        message: "Invalid form data",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 400 },
    );
  }

  try {
    configureCloudinary();
  } catch (error) {
    console.error("Cloudinary configuration failed:", error);
    return NextResponse.json(
      { message: "Image uploads are not configured" },
      { status: 500 },
    );
  }

  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    return NextResponse.json(
      { message: "Database unavailable" },
      { status: 503 },
    );
  }

  let uploadResult: UploadApiResponse;
  try {
    uploadResult = await uploadImage(imageFile);
  } catch (error) {
    console.error("Event image upload failed:", error);
    return NextResponse.json(
      { message: "Failed to upload event image" },
      { status: 502 },
    );
  }

  try {
    const createdEvent = await Event.create({
      ...eventData,
      image: uploadResult.secure_url,
    });

    return NextResponse.json(
      {
        message: "Event created successfully",
        event: createdEvent,
      },
      { status: 201 },
    );
  } catch (error) {
    try {
      await cloudinary.uploader.destroy(uploadResult.public_id, {
        resource_type: "image",
      });
    } catch (cleanupError) {
      console.error("Failed to remove unused event image:", cleanupError);
    }

    console.error("Event creation failed:", error);

    if (isBadEventDataError(error)) {
      return NextResponse.json(
        {
          message: "Event validation failed",
          error: error.message,
        },
        { status: 400 },
      );
    }

    if (
      error instanceof mongoose.mongo.MongoServerError &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "An event with this title or slug already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        message: "Event creation failed",
        error: "Internal server error",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  try{
    await connectDB();
    const events=await Event.find().sort({createdAt:-1});
    return NextResponse.json({message:'Events fetched successfully',events},{status:200})
  }
  catch(e){
    return NextResponse.json({message:'Event fetching failed',error:e},{status:500})
  }
}