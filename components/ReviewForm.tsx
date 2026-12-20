"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { StarIcon } from "./StarIcon";

type LoadStatus = "loading" | "ready" | "not-found" | "error";

const starValues = [1, 2, 3, 4, 5];

const primaryButtonClass =
  "inline-flex h-12 w-full items-center justify-center rounded-xl bg-foreground px-6 text-[15px] font-medium text-background transition-colors hover:bg-[#35312c] disabled:cursor-not-allowed disabled:bg-[#d8d2c7] disabled:text-[#8d867c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function ReviewForm({ restaurantId }: { restaurantId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [restaurantName, setRestaurantName] = useState("");
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadRestaurant() {
      setStatus("loading");

      try {
        const response = await fetch(
          `/api/restaurants/${encodeURIComponent(restaurantId)}`,
          { cache: "no-store", signal: controller.signal },
        );

        if (response.status === 404) {
          setStatus("not-found");
          return;
        }

        const body = await response.json().catch(() => null);

        if (!response.ok || !body?.name) {
          setLoadError(
            body?.error ?? "Something went wrong while loading this restaurant.",
          );
          setStatus("error");
          return;
        }

        setRestaurantName(body.name as string);
        setStatus("ready");
      } catch {
        if (controller.signal.aborted) return;
        setLoadError("Could not reach the server. Please try again.");
        setStatus("error");
      }
    }

    loadRestaurant();

    return () => controller.abort();
  }, [restaurantId, attempt]);

  const submitDisabled =
    rating === null || comment.trim().length === 0 || submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating === null || comment.trim().length === 0) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: Number(restaurantId),
          rating,
          comment,
        }),
      });

      const body = await response.json().catch(() => null);

      if (!response.ok) {
        setSubmitError(
          body?.error ?? "Something went wrong while saving your review.",
        );
        setSubmitting(false);
        return;
      }

      router.push(`/restaurant/${restaurantId}`);
    } catch {
      setSubmitError("Could not reach the server. Please try again.");
      setSubmitting(false);
    }
  }

  if (status === "loading") {
    return (
      <main
        aria-busy="true"
        aria-label="Loading review form"
        className="mx-auto min-h-screen w-full max-w-[560px] px-6 pb-20 pt-12 sm:px-8 sm:pt-16"
      >
        <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
        <div className="mt-5 h-9 w-3/5 animate-pulse rounded-lg bg-line" />
        <div className="mt-12 h-11 w-64 animate-pulse rounded-xl bg-line" />
        <div className="mt-9 h-40 w-full animate-pulse rounded-xl bg-line/80" />
        <div className="mt-8 h-12 w-full animate-pulse rounded-xl bg-line" />
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16 sm:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
          Zomato Lite
        </p>
        <h1 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-foreground">
          Restaurant not found.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
          There is no restaurant to review at this address.
        </p>
        <div className="mt-7">
          <Link
            href="/restaurant/1"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-foreground px-6 text-[15px] font-medium text-background transition-colors hover:bg-[#35312c]"
          >
            Go to Ludhiana Burrito
          </Link>
        </div>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16 sm:px-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
          Zomato Lite
        </p>
        <h1 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-foreground">
          We couldn’t load this page.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">
          {loadError || "Something went wrong while loading this restaurant."}
        </p>
        <div className="mt-7">
          <button
            type="button"
            onClick={() => setAttempt((count) => count + 1)}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-foreground px-6 text-[15px] font-medium text-background transition-colors hover:bg-[#35312c]"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
          Write a review
        </p>
        <h1 className="mt-4 text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[38px]">
          {restaurantName}
        </h1>
      </header>

      <form onSubmit={handleSubmit} noValidate className="mt-11">
        <div>
          <p id="rating-label" className="text-[14px] font-medium text-foreground">
            Your rating
          </p>
          <div
            role="group"
            aria-labelledby="rating-label"
            className="-ml-2.5 mt-3 flex flex-wrap items-center gap-1"
          >
            {starValues.map((value) => {
              const selected = rating !== null && value <= rating;

              return (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                  aria-pressed={selected}
                  disabled={submitting}
                  onClick={() => setRating(value)}
                  className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed ${
                    selected
                      ? "text-accent"
                      : "text-[#cec7bb] hover:text-[#9f9586]"
                  }`}
                >
                  <StarIcon filled={selected} className="h-9 w-9" />
                </button>
              );
            })}
            <span
              className="ml-2.5 text-[13px] text-muted"
              aria-live="polite"
            >
              {rating === null ? "Pick 1 to 5" : `${rating} of 5`}
            </span>
          </div>
        </div>

        <div className="mt-8">
          <label
            htmlFor="comment"
            className="text-[14px] font-medium text-foreground"
          >
            Your comment
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={5}
            value={comment}
            disabled={submitting}
            onChange={(event) => setComment(event.target.value)}
            placeholder="What did you order? How was it?"
            className="mt-3 w-full resize-none rounded-xl border border-line bg-surface px-4 py-3.5 text-[16px] leading-7 text-foreground transition-colors placeholder:text-[#a39b90] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-60"
          />
        </div>

        {submitError ? (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-[#e7c8b8] bg-[#f8eae2] px-4 py-3 text-[14px] leading-6 text-[#8c3c1f]"
          >
            {submitError}
          </p>
        ) : null}

        <button type="submit" disabled={submitDisabled} className={`${primaryButtonClass} mt-7`}>
          {submitting ? "Submitting…" : "Submit"}
        </button>
      </form>
    </main>
  );
}
