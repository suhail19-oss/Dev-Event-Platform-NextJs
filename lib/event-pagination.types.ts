export const EVENTS_PAGE_SIZE = 6;

export interface PaginatedEvent {
  slug: string;
  title: string;
  image: string;
  location: string;
  date: string;
  time: string;
}

export interface EventsPage {
  events: PaginatedEvent[];
  page: number;
  hasMore: boolean;
}
