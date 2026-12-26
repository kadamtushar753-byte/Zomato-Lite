import Link from "next/link";
import { MapPinIcon, PenIcon } from "./Icons";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-[12px] bg-ink text-cream ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-[74%] w-[74%]">
        <path
          d="M9 10h13L9.5 22H23"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="24.5" cy="8" r="2.1" fill="#E9A23B" />
      </svg>
    </span>
  );
}

export function SiteHeader({
  label,
  icon = "pin",
}: {
  label?: string;
  icon?: "pin" | "pen";
}) {
  return (
    <header className="flex items-center justify-between gap-4">
      <Link
        href="/restaurant/1"
        className="group inline-flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 focus-visible:ring-offset-background"
      >
        <BrandMark />
        <span className="font-display text-[19px] font-semibold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
          Zomato Lite
        </span>
      </Link>

      {label ? (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-[12px] font-medium text-ink-soft">
          {icon === "pin" ? (
            <MapPinIcon className="h-3.5 w-3.5 text-accent" />
          ) : (
            <PenIcon className="h-3.5 w-3.5 text-accent" />
          )}
          {label}
        </span>
      ) : null}
    </header>
  );
}
