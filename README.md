# DevEvent

🔗 **Live Demo:** [DevEvent Platform](https://dev-event-platform-omega.vercel.app/)

DevEvent is an event discovery and hosting application built with Next.js App
Router, TypeScript, Tailwind CSS v4, Mongoose, and MongoDB. Event poster images
are uploaded to Cloudinary.

## Features

- Discover events on the homepage and the full `/events` listing.
- Open event details at `/event/[slug]`.
- Create an event at `/create-event`; the new event is saved and its detail
  page opens from the success dialog.
- Reserve a spot for an event using an email address.
- View related events selected by shared tags.
- Optional browser analytics with PostHog.

## Requirements

- Node.js 20.9 or later
- npm
- MongoDB Atlas or another MongoDB deployment
- A Cloudinary account for event image uploads

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set your values:

   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
   CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
   NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=<posthog-project-token>
   NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
   ```

   Use your own credentials and URL-encode special characters in MongoDB
   passwords. Keep `.env` local; environment files are excluded by `.gitignore`.
   In development, the client instrumentation expects both PostHog variables.

3. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Creating an event

Open `/create-event` and complete the form. The event is submitted as
`multipart/form-data` to `POST /api/events`. The image is uploaded to Cloudinary;
the returned secure URL and event details are stored in MongoDB. The homepage
and `/events` list database events newest first, six at a time, with a
“Load 6 more” control. Selecting an event opens `/event/[slug]`.

The event form requires a title, description, overview, image, venue, location,
date, time, format (`online`, `offline`, or `hybrid`), audience, organizer, at
least one agenda item, and at least one tag.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/events` | List events; pass `?page=2` (and later page numbers) to fetch another six |
| `POST` | `/api/events` | Create an event with multipart form data and image |
| `GET` | `/api/events/[slug]` | Fetch event details |
| `POST` | `/api/events/[slug]/bookings` | Book an event with a JSON email |

Example booking request:

```http
POST /api/events/nextjs-meetup/bookings
Content-Type: application/json

{"email":"attendee@example.com"}
```

The same email can book an event once. Bookings are stored using the existing
Mongoose Booking model.

## Checks and production

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

The homepage's featured events are cached for performance. Creating an event
invalidates that cache so newly published events can appear on the next visit.
