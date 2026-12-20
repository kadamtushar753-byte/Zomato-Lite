"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { formatDate, formatRating, formatReviewCount } from "@/lib/format";
import type { RestaurantPageData } from "@/lib/types";
import { Stars } from "./Stars";

type LoadStatus = "loading" | "ready" | "not-found" | "error";

const primaryLinkClass =
  "inline-flex h-12 w-full items-center justify-center rounded-xl bg-foreground px-6 text-[15px] font-medium text-background transition-colors hover:bg-[#35312c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:w-auto";

function StateScreen({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[560px] flex-col justify-center px-6 py-16 sm:px-8">
      <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
        Zomato Lite
      </p>
      <h1 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.035em] text-foreground">
        {title}
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">{message}</p>
      {action ? <div className="mt-7">{action}</div> : null}
    </main>
  );
}

export function RestaurantView({ restaurantId }: { restaurantId: string }) {
  const [data, setData] = useState<RestaurantPageData | null>(null);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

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

        if (!response.ok || !body) {
          setErrorMessage(
            body?.error ?? "Something went wrong while loading this restaurant.",
          );
          setStatus("error");
          return;
        }

        setData(body as RestaurantPageData);
        setStatus("ready");
      } catch {
        if (controller.signal.aborted) return;
        setErrorMessage("Could not reach the server. Please try again.");
        setStatus("error");
      }
    }

    loadRestaurant();

    return () => controller.abort();
  }, [restaurantId, attempt]);

  if (status === "loading") {
    return (
      <main
        aria-busy="true"
        aria-label="Loading restaurant"
        className="mx-auto min-h-screen w-full max-w-[560px] px-6 pb-20 pt-12 sm:px-8 sm:pt-16"
      >
        <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
        <div className="mt-5 h-9 w-2/3 animate-pulse rounded-lg bg-line" />
        <div className="mt-3 h-4 w-40 animate-pulse rounded-md bg-line/80" />
        <div className="mt-10 border-y border-line py-8">
          <div className="h-[72px] w-44 animate-pulse rounded-xl bg-line" />
        </div>
        <div className="mt-8 h-44 animate-pulse rounded-2xl bg-accent-soft" />
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <StateScreen
        title="Restaurant not found."
        message="That restaurant does not exist in Zomato Lite yet."
        action={
          <Link href="/restaurant/1" className={primaryLinkClass}>
            Go to Ludhiana Burrito
          </Link>
        }
      />
    );
  }

  if (status === "error" || !data) {
    return (
      <StateScreen
        title="We couldn’t load this page."
        message={
          errorMessage || "Something went wrong while loading this restaurant."
        }
        action={
          <button
            type="button"
            onClick={() => setAttempt((count) => count + 1)}
            className={primaryLinkClass}
          >
            Try again
          </button>
        }
      />
    );
  }

  const { latestReview } = data;

  return (
    <main className="mx-auto w-full max-w-[560px] px-6 pb-20 pt-12 sm:px-8 sm:pt-16">
      <header>
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
          Zomato Lite
        </p>
        <h1 className="mt-4 text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] text-foreground sm:text-[38px]">
          {data.name}
        </h1>
        <p className="mt-2.5 text-[15px] text-muted">
          {data.cuisine}
          <span aria-hidden="true" className="mx-2 text-[#b9b0a3]">
            ·
          </span>
          {data.area}
        </p>
      </header>

      <section aria-label="Rating summary" className="mt-10 border-y border-line py-8">
        {data.averageRating === null ? (
          <div>
            <p className="text-[27px] font-semibold leading-tight tracking-[-0.035em] text-foreground">
              No rating yet
            </p>
            <p className="mt-2 text-[14px] text-muted">
              Ratings will appear here after the first review.
            </p>
          </div>
        ) : (
          <div className="flex items-end gap-4">
            {/* The backend computed this average. The page only formats and prints it. */}
            <p className="text-[84px] font-semibold leading-[0.82] tracking-[-0.065em] text-foreground sm:text-[96px]">
              {formatRating(data.averageRating)}
            </p>
            <div className="pb-1.5">
              <p className="text-[13px] font-medium text-foreground">out of 5</p>
              <p className="mt-1 text-[13px] text-muted">
                {formatReviewCount(data.totalReviews)}
              </p>
            </div>
          </div>
        )}
      </section>

      {latestReview ? (
        <>
          <section aria-labelledby="latest-review-heading" className="mt-8">
            <h2
              id="latest-review-heading"
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent"
            >
              Latest review
            </h2>
            <article className="mt-3 rounded-2xl border border-[#e7d7c7] bg-accent-soft px-5 py-6 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars rating={latestReview.rating} size="md" />
                <time
                  dateTime={latestReview.createdAt}
                  className="text-[13px] text-muted"
                >
                  {formatDate(latestReview.createdAt)}
                </time>
              </div>
              <p className="mt-4 text-[19px] leading-[1.55] tracking-[-0.012em] text-foreground sm:text-[20px]">
                {latestReview.comment}
              </p>
            </article>
          </section>

          {data.reviews.length > 0 ? (
            <section aria-labelledby="earlier-reviews-heading" className="mt-10">
              <h2
                id="earlier-reviews-heading"
                className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted"
              >
                Earlier reviews
              </h2>
              <ol className="mt-3 divide-y divide-line border-t border-line">
                {data.reviews.map((review) => (
                  <li key={review.id} className="py-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars rating={review.rating} />
                      <time
                        dateTime={review.createdAt}
                        className="text-[13px] text-muted"
                      >
                        {formatDate(review.createdAt)}
                      </time>
                    </div>
                    <p className="mt-3 text-[16px] leading-7 text-foreground">
                      {review.comment}
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </>
      ) : (
        <section className="mt-8 rounded-2xl border border-dashed border-[#d4cbbd] bg-surface/60 px-6 py-10 text-center">
          <p className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
            No reviews yet.
          </p>
          <p className="mx-auto mt-2 max-w-xs text-[14px] leading-6 text-muted">
            Be the first person to share what you thought of {data.name}.
          </p>
        </section>
      )}

      <div className="mt-10">
        <Link href={`/review/${restaurantId}`} className={primaryLinkClass}>
          {latestReview ? "Write a review" : "Write the first review"}
        </Link>
      </div>
    </main>
  );
}
