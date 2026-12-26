import { StarIcon } from "./StarIcon";

type StarsProps = {
  rating: number;
  size?: "sm" | "md" | "lg";
};

const positions = [1, 2, 3, 4, 5];

const sizeClasses = {
  sm: "h-3.5 w-3.5",
  md: "h-[18px] w-[18px]",
  lg: "h-6 w-6",
};

export function Stars({ rating, size = "sm" }: StarsProps) {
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
          className={`${sizeClasses[size]} ${
            position <= rating ? "text-accent" : "text-[#d8cdbd]"
          }`}
        />
      ))}
    </span>
  );
}
