import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function StrokeIcon({
  className = "h-5 w-5",
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </StrokeIcon>
  );
}

export function CalendarIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </StrokeIcon>
  );
}

export function ChatIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 9 9 0 0 1-3.8-.8L3 21l1.9-5.1A8.2 8.2 0 0 1 4 11.5 8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z" />
      <path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01" strokeWidth={2.6} />
    </StrokeIcon>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </StrokeIcon>
  );
}

export function ChiliIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M10.2 6.2c1.4-1.7 3.4-2.1 4.8-1 1.4 1.1 1.3 2.5 2.8 2.5 1.3 0 2.3.6 2.7 1.6-2.7.3-2.9 2.8-4.7 5.3-2 2.8-4.8 4.3-7.8 4.3-1.8 0-3.2-.6-4.2-1.6 2.7-.4 4.2-2.1 5.2-4.4 1.1-2.4 1-4.5 1.2-6.7Z" />
      <path d="M10.2 6.2C10 4.8 9.1 3.8 7.8 3.4" />
    </StrokeIcon>
  );
}

export function LeafIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M20 4C11.5 4.3 6 8.3 6 14.2c0 2.1.7 4 2 5.5C9.6 14 12.8 10.4 17 8.5c-3.3 2.6-6 6.1-7.5 11.2" />
      <path d="M20 4c.2 7.2-2.2 13.4-8.5 13.4-1.1 0-2.1-.2-3.1-.6" />
    </StrokeIcon>
  );
}

export function MapPinIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.6" />
    </StrokeIcon>
  );
}

export function PenIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </StrokeIcon>
  );
}

export function QuoteIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M9.6 6.2C6.4 7.7 4.8 10.1 4.8 13.2c0 2.7 1.6 4.5 3.9 4.5 2 0 3.5-1.5 3.5-3.5 0-1.9-1.3-3.3-3.1-3.3-.3 0-.7 0-1 .1.3-1.3 1.3-2.4 2.8-3.2L9.6 6.2Zm8.7 0c-3.2 1.5-4.8 3.9-4.8 7 0 2.7 1.6 4.5 3.9 4.5 2 0 3.5-1.5 3.5-3.5 0-1.9-1.3-3.3-3.1-3.3-.3 0-.7 0-1 .1.3-1.3 1.3-2.4 2.8-3.2l-1.3-1.6Z" />
    </svg>
  );
}

export function ShieldIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.2 2.2 4-4.4" />
    </StrokeIcon>
  );
}

export function SparkleIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M11 7.5c.5 4.5 2.5 6.5 7 7-4.5.5-6.5 2.5-7 7-.5-4.5-2.5-6.5-7-7 4.5-.5 6.5-2.5 7-7Z" />
      <path d="M19 3v3M17.5 4.5h3" />
    </StrokeIcon>
  );
}

export function UtensilsIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18" />
      <path d="M17 3c-1.7 2-2.5 4.3-2.5 6.8 0 1.8.8 3 2.5 3.2V21" />
    </StrokeIcon>
  );
}
