import { Suspense } from "react";
import EventDetails, {
  EventDetailsLoading,
} from "@/components/EventDetails";

type EventDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

export default function EventDetailsPage({
  params,
}: EventDetailsPageProps) {
  return (
    <Suspense fallback={<EventDetailsLoading />}>
      <EventDetails params={params} />
    </Suspense>
  );
}
