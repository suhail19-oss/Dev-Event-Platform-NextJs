"use client";

import Image from "next/image";
import Link from "next/link";
import posthog from "posthog-js";

interface Props {
  title: string;
  image: string;
  slug?: string;
  location: string;
  date: string;
  time: string;
}

const EventCard = ({ title, image, slug, location, date, time }: Props) => {
  const handleSelection = () => {
    posthog.capture("event_selected", {
      event_title: title,
      source: "featured_event_card",
    });
    posthog.logger.info("featured event selected", {
      action: "event_selected",
      source: "featured_event_card",
    });
  };

  return (
    <Link
      href={slug ? `/events/${slug}` : "/events"}
      onClick={handleSelection}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-dark-100 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5"
    >
      {/* Event Poster */}
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />

        {/* Featured Badge */}
        <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
          Featured Event
        </span>
      </div>

      {/* Event Content */}
      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Event Title */}
        <h3 className="line-clamp-2 text-xl font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-primary">
          {title}
        </h3>

        {/* Event Location */}
        <div className="flex items-center gap-2.5 text-sm text-light-200">
          <Image
            src="/icons/pin.svg"
            alt=""
            width={16}
            height={16}
            className="shrink-0"
          />
          <p className="line-clamp-1">{location}</p>
        </div>

        {/* Event Date and Time */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-light-200">
          {/* Date */}
          <div className="flex items-center gap-2">
            <Image
              src="/icons/calendar.svg"
              alt=""
              width={16}
              height={16}
              className="shrink-0"
            />
            <span>{date}</span>
          </div>

          {/* Time */}
          <div className="flex items-center gap-2">
            <Image
              src="/icons/clock.svg"
              alt=""
              width={16}
              height={16}
              className="shrink-0"
            />
            <span>{time}</span>
          </div>
        </div>

        {/* Card Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-white/[0.08] pt-4">
          <span className="text-sm font-medium text-white/50 transition-colors group-hover:text-primary">
            Explore Event
          </span>

          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-black">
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
            >
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;
