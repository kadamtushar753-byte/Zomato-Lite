type StarIconProps = {
  filled?: boolean;
  className?: string;
};

export function StarIcon({ filled = true, className = "" }: StarIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.6}
      strokeLinejoin="round"
    >
      <path d="M12 2.75l2.86 5.8 6.39.93-4.63 4.51 1.1 6.37L12 17.36l-5.72 3 1.1-6.37L2.75 9.48l6.39-.93L12 2.75z" />
    </svg>
  );
}
