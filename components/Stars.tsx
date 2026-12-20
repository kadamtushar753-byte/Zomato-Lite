import { StarIcon } from "./StarIcon";

type StarsProps = {
  rating: number;
  size?: "sm" | "md";
};

const positions = [1, 2, 3, 4, 5];

export function Stars({ rating, size = "sm" }: StarsProps) {
  const dimensions = size === "md" ? "h-[18px] w-[18px]" : "h-3.5 w-3.5";

  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${rating} out of 5 stars`}
    >
      {positions.map((position) => (
        <StarIcon
          key={position}
          filled={position <= rating}
          className={`${dimensions} ${
            position <= rating ? "text-accent" : "text-[#d6cfc4]"
          }`}
        />
      ))}
    </span>
  );
}
