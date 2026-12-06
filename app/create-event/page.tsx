import CreateEventForm from "@/components/CreateEventForm";

export default function CreateEventPage() {
  return (
    <div className="relative min-h-full overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-primary/[0.07] blur-[150px]" />
        <div className="absolute right-0 top-[500px] h-[350px] w-[350px] rounded-full bg-purple-600/[0.05] blur-[140px]" />
      </div>

      <section className="relative mx-auto w-full max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="mb-9 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Bring the community together
          </p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Create an Event<span className="text-primary">.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Share the details and make it easy for developers to discover your
            next event.
          </p>
        </div>

        <CreateEventForm />
      </section>
    </div>
  );
}
