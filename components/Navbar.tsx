"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import posthog from "posthog-js";
import { useState } from "react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Events", href: "/events" },
  { name: "Create Event", href: "/create-event" },
];

const Navbar = () => {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const trackNavigation = (href: string, source: string) => {
    if (href === "/events") {
      posthog.capture("event_catalogue_opened", { source });
      posthog.logger.info("event catalogue opened", {
        action: "event_catalogue_opened",
        source,
      });
    }

    if (href === "/create-event") {
      posthog.capture("event_creation_started", { source });
      posthog.logger.info("event creation started", {
        action: "event_creation_started",
        source,
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#030708]/80 backdrop-blur-xl">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#59deca]/20 bg-[#59deca]/10 transition-all duration-300 group-hover:bg-[#59deca]/20">
            <Image
              src="/icons/logo.png"
              alt="DevEvent logo"
              width={28}
              height={28}
              className="object-contain"
              priority
            />
          </div>

          <span className="text-xl font-bold tracking-tight text-white">
            Dev<span className="text-[#59deca]">Event</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <ul className="hidden list-none items-center gap-2 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => trackNavigation(link.href, "desktop_navigation")}
                  className={`relative rounded-lg px-4 py-2 text-sm font-medium transition-all duration-300 ${
                    active
                      ? "bg-[#59deca]/10 text-[#59deca]"
                      : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:block">
          <Link
            href="/create-event"
            onClick={() => trackNavigation("/create-event", "desktop_cta")}
            className="group flex items-center gap-2 rounded-lg bg-[#59deca] px-5 py-2.5 text-sm font-semibold text-[#030708] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7aead9] hover:shadow-lg hover:shadow-[#59deca]/10"
          >
            Host an Event
            <span className="transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white transition-colors hover:bg-white/10 md:hidden"
        >
          {menuOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Navigation */}
      <div
        className={`grid transition-all duration-300 ease-in-out md:hidden ${
          menuOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="flex flex-col gap-2 border-t border-white/[0.08] px-5 py-4">
            {navLinks.map((link) => {
              const active = isActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    trackNavigation(link.href, "mobile_navigation");
                    setMenuOpen(false);
                  }}
                  className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#59deca]/10 text-[#59deca]"
                      : "text-white/60 hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}

            <Link
              href="/create-event"
              onClick={() => {
                trackNavigation("/create-event", "mobile_cta");
                setMenuOpen(false);
              }}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#59deca] px-5 py-3 text-sm font-semibold text-[#030708] transition-colors hover:bg-[#7aead9]"
            >
              Host an Event →
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
