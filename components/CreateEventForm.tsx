"use client";

import { CheckCircle2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

function toStringList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") {
    return [];
  }

  return value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function Field({
  label,
  name,
  required = true,
  type = "text",
  placeholder,
  maxLength,
}: {
  label: string;
  name: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-white/80">
        {label}
      </span>
      <input
        className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
      />
    </label>
  );
}

export default function CreateEventForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [createdEvent, setCreatedEvent] = useState<{
    slug: string;
    title: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const agenda = toStringList(formData.get("agenda"));
    const tags = toStringList(formData.get("tags"));

    if (agenda.length === 0 || tags.length === 0) {
      setErrorMessage("Add at least one agenda item and one topic tag.");
      setSubmitting(false);
      return;
    }

    formData.set("agenda", JSON.stringify(agenda));
    formData.set("tags", JSON.stringify(tags));

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        body: formData,
      });
      const payload: unknown = await response.json();

      if (
        typeof payload !== "object" ||
        payload === null ||
        !("message" in payload) ||
        typeof payload.message !== "string"
      ) {
        throw new Error("The server returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(payload.message);
      }

      if (
        !("event" in payload) ||
        typeof payload.event !== "object" ||
        payload.event === null ||
        !("slug" in payload.event) ||
        typeof payload.event.slug !== "string"
      ) {
        throw new Error("Event was created, but its page link was not returned.");
      }

      setCreatedEvent({
        slug: payload.event.slug,
        title:
          "title" in payload.event && typeof payload.event.title === "string"
            ? payload.event.title
            : "Your event",
      });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to create the event. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
    <form
      onSubmit={handleSubmit}
      className="space-y-8 rounded-2xl border border-white/10 bg-dark-100/90 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-8"
    >
      <section>
        <h2 className="text-lg font-semibold text-white">About the event</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Event title" name="title" maxLength={100} />
          </div>
          <div className="sm:col-span-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-white/80">
                Short description
              </span>
              <textarea
                name="description"
                required
                maxLength={1000}
                rows={3}
                className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                placeholder="What is this event about?"
              />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-white/80">
                Event overview
              </span>
              <textarea
                name="overview"
                required
                maxLength={500}
                rows={4}
                className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                placeholder="Add more details for attendees."
              />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-white/80">
                Event image
              </span>
              <input
                type="file"
                name="image"
                accept="image/*"
                required
                className="block w-full cursor-pointer rounded-xl border border-white/10 bg-black/20 text-sm text-light-200 file:mr-4 file:border-0 file:bg-white/[0.06] file:px-4 file:py-3 file:font-medium file:text-white hover:file:bg-white/10"
              />
              <span className="mt-2 block text-xs text-muted-foreground">
                Choose an image to upload as the event poster.
              </span>
            </label>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.08] pt-7">
        <h2 className="text-lg font-semibold text-white">When and where</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Venue" name="venue" placeholder="e.g. Convention Center" />
          <Field label="City or location" name="location" placeholder="e.g. Austin, TX" />
          <Field label="Date" name="date" type="date" />
          <Field label="Time" name="time" type="time" />
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">
              Event format
            </span>
            <select
              name="mode"
              required
              defaultValue=""
              className="w-full rounded-xl border border-white/10 bg-[#0d161a] px-4 py-3 text-sm text-white outline-none transition focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
            >
              <option value="" disabled>
                Select a format
              </option>
              <option value="online">Online</option>
              <option value="offline">In person</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </label>
          <Field label="Audience" name="audience" placeholder="e.g. All skill levels" />
          <Field label="Organizer" name="organizer" placeholder="Name or organization" />
        </div>
      </section>

      <section className="border-t border-white/[0.08] pt-7">
        <h2 className="text-lg font-semibold text-white">Plan and topics</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter one item per line.
        </p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">
              Agenda
            </span>
            <textarea
              name="agenda"
              required
              rows={5}
              className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              placeholder={"Welcome and introductions\nKeynote\nNetworking"}
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">
              Topic tags
            </span>
            <textarea
              name="tags"
              required
              rows={5}
              className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
              placeholder={"Next.js\nWeb development\nNetworking"}
            />
          </label>
        </div>
      </section>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/20 bg-red-400/[0.06] px-4 py-3 text-sm text-red-200"
        >
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-primary px-6 py-4 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Creating event..." : "Create event"}
      </button>
    </form>
      {createdEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-5 py-8 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="event-created-title"
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-dark-100 p-7 text-center shadow-2xl shadow-black/50 sm:p-9"
          >
            <button
              type="button"
              aria-label="Close event created dialog"
              onClick={() => setCreatedEvent(null)}
              className="absolute right-4 top-4 flex size-9 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/[0.06] hover:text-white"
            >
              <X aria-hidden="true" size={18} />
            </button>
            <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary">
              <CheckCircle2 aria-hidden="true" size={28} />
            </span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Event published
            </p>
            <h2
              id="event-created-title"
              className="mt-2 text-2xl font-bold tracking-tight text-white"
            >
              {createdEvent.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Your event has been created and is now available to explore.
            </p>
            <button
              type="button"
              autoFocus
              onClick={() =>
                router.push(
                  `/event/${encodeURIComponent(createdEvent.slug)}`,
                )
              }
              className="mt-7 w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-bold text-primary-foreground transition hover:-translate-y-0.5 hover:bg-primary/90"
            >
              View event
            </button>
            <button
              type="button"
              onClick={() => setCreatedEvent(null)}
              className="mt-3 w-full rounded-xl border border-white/10 px-5 py-3 text-sm font-medium text-white/70 transition hover:bg-white/[0.05] hover:text-white"
            >
              Stay on this page
            </button>
          </div>
        </div>
      )}
    </>
  );
}
