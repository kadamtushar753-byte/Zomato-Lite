"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { SiteHeader } from "./Brand";
import {
  ArrowRightIcon,
  ChatIcon,
  ChiliIcon,
  LeafIcon,
  PenIcon,
  QuoteIcon,
  ShieldIcon,
  SparkleIcon,
} from "./Icons";
import { StarIcon } from "./StarIcon";

type LoadStatus = "loading" | "ready" | "not-found" | "error";

const starValues = [1, 2, 3, 4, 5];

const ratingWords: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Great",
  5: "Loved it",
};

const primaryLinkClass =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-cream transition-colors hover:bg-[#342b23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

function ReviewState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[1060px] flex-col px-5 pb-12 pt-6 sm:px-8 sm:pt-8">
      <SiteHeader label="Your review" icon="pen" />
      <div className="flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-xl rounded-[32px] border border-line bg-surface px-6 py-10 text-center sm:px-12 sm:py-14">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <PenIcon className="h-7 w-7" />
          </span>
          <p className="eyebrow mt-6 text-accent">Zomato Lite</p>
          <h1 className="mt-3 font-display text-[36px] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[42px]">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-[15px] leading-7 text-muted">
            {message}
          </p>
          {action ? <div className="mt-7 flex justify-center">{action}</div> : null}
        </div>
      </div>
    </main>
  );
}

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
        className="mx-auto min-h-screen w-full max-w-[1060px] px-5 pb-16 pt-6 sm:px-8 sm:pt-8"
      >
        <SiteHeader label="Your review" icon="pen" />
        <div className="mt-7 grid animate-pulse gap-6 lg:mt-10 lg:grid-cols-[0.88fr_1.12fr]">
          <div className="min-h-[560px] rounded-[32px] bg-ink/85" />
          <div className="rounded-[32px] border border-line bg-surface p-8">
            <div className="h-4 w-24 rounded-full bg-line" />
            <div className="mt-4 h-10 w-3/4 rounded-xl bg-line" />
            <div className="mt-10 h-36 rounded-[24px] bg-accent-soft" />
            <div className="mt-8 h-40 rounded-[22px] bg-line/70" />
            <div className="mt-6 h-14 rounded-full bg-line" />
          </div>
        </div>
      </main>
    );
  }

  if (status === "not-found") {
    return (
      <ReviewState
        title="Restaurant not found."
        message="There is no restaurant to review at this address."
        action={
          <Link href="/restaurant/1" className={primaryLinkClass}>
            Go to Ludhiana Burrito
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        }
      />
    );
  }

  if (status === "error") {
    return (
      <ReviewState
        title="We couldn’t load this page."
        message={loadError || "Something went wrong while loading this restaurant."}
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

  const nameWords = restaurantName.trim().split(/\s+/);
  const hasMultipleWords = nameWords.length > 1;
  const firstPartOfName = hasMultipleWords
    ? nameWords.slice(0, -1).join(" ")
    : restaurantName;
  const lastPartOfName = hasMultipleWords ? nameWords[nameWords.length - 1] : "";

  return (
    <main className="mx-auto w-full max-w-[1060px] px-5 pb-14 pt-6 sm:px-8 sm:pb-16 sm:pt-8">
      <SiteHeader label="Your review" icon="pen" />

      <div className="mt-7 grid gap-6 lg:mt-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-stretch lg:gap-7">
        <aside className="relative flex flex-col overflow-hidden rounded-[32px] bg-ink p-7 text-cream sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-5 h-32 w-32 rounded-full border border-white/10"
          />
          <ChiliIcon className="pointer-events-none absolute right-6 top-6 h-11 w-11 rotate-12 text-saffron/40" />
          <QuoteIcon className="pointer-events-none absolute bottom-28 -left-5 h-32 w-32 text-white/[0.035]" />

          <div className="relative">
            <p className="eyebrow inline-flex items-center gap-2 text-saffron">
              <PenIcon className="h-3.5 w-3.5" />
              Write a review
            </p>
            <h1 className="mt-4 font-display text-[44px] font-semibold leading-[0.95] tracking-[-0.04em] text-cream sm:text-[54px]">
              {hasMultipleWords ? (
                <>
                  {firstPartOfName}{" "}
                  <span className="block italic text-saffron">
                    {lastPartOfName}
                  </span>
                </>
              ) : (
                restaurantName
              )}
            </h1>
            <p className="mt-5 max-w-md text-[14px] leading-7 text-cream/70 sm:text-[15px]">
              Tell it like it is. Your stars and words go straight onto the
              restaurant page for the next hungry diner.
            </p>
          </div>

          <div className="relative mt-7 overflow-hidden rounded-[24px] border border-white/10 bg-white/5">
            <div className="relative aspect-[4/3]">
              <Image
                src="/images/steak-wrap.jpg"
                alt="A sliced spinach-tortilla wrap filled with steak, greens, cucumber and avocado on a wooden board"
                fill
                priority
                sizes="(min-width: 1024px) 390px, (min-width: 640px) 560px, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          <ol className="relative mt-7 space-y-4">
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-saffron">
                <StarIcon filled className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-cream">
                  Pick your stars
                </span>
                <span className="block text-[12px] leading-5 text-cream/55">
                  From poor to loved it.
                </span>
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-saffron">
                <ChatIcon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-cream">
                  Share the details
                </span>
                <span className="block text-[12px] leading-5 text-cream/55">
                  What did you order? How was it?
                </span>
              </span>
            </li>
            <li className="flex items-center gap-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-saffron">
                <SparkleIcon className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-[13px] font-semibold text-cream">
                  See it on the page
                </span>
                <span className="block text-[12px] leading-5 text-cream/55">
                  Fresh rating, fresh tally, straight away.
                </span>
              </span>
            </li>
          </ol>

          <p className="relative mt-7 flex items-center gap-2 text-[11px] text-cream/45">
            <ShieldIcon className="h-4 w-4 shrink-0" />
            No account needed. One review, straight to the page.
          </p>
        </aside>

        <section className="rounded-[32px] border border-line bg-surface p-6 sm:p-9 lg:flex lg:flex-col lg:justify-center">
          <form onSubmit={handleSubmit} noValidate>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-accent">Step 1</p>
                <h2 className="mt-2 font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[36px]">
                  How was your visit?
                </h2>
              </div>
              <div
                className={`flex h-[68px] w-[68px] shrink-0 flex-col items-center justify-center rounded-[20px] border text-center transition-colors ${
                  rating !== null
                    ? "border-accent/25 bg-accent-soft text-accent"
                    : "border-line bg-background/60 text-muted"
                }`}
              >
                <span className="font-display text-[26px] font-semibold leading-none">
                  {rating ?? "–"}
                </span>
                <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] opacity-70">
                  of 5
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-[24px] border border-line bg-background/55 p-3 sm:p-4">
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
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
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border px-1 pb-3 pt-4 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed sm:pb-4 sm:pt-5 ${
                        selected
                          ? "-translate-y-1 border-accent/25 bg-surface shadow-[0_10px_22px_-14px_rgba(93,52,26,0.6)]"
                          : "border-transparent hover:-translate-y-0.5 hover:border-line hover:bg-surface/70"
                      }`}
                    >
                      <StarIcon
                        filled={selected}
                        className={`h-9 w-9 transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11 ${
                          selected ? "text-accent" : "text-[#D3C6B5]"
                        }`}
                      />
                      <span
                        className={`text-[10px] font-semibold leading-none sm:text-[11px] ${
                          selected ? "text-accent" : "text-muted"
                        }`}
                      >
                        {ratingWords[value]}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div
                className="mt-4 flex min-h-7 items-center justify-center gap-2 text-[13px] text-muted"
                aria-live="polite"
              >
                {rating !== null ? (
                  <>
                    <SparkleIcon className="h-4 w-4 text-accent" />
                    <span className="font-semibold text-ink">
                      {ratingWords[rating]}
                    </span>
                    <span>· {rating} out of 5</span>
                  </>
                ) : (
                  "Tap a star to pick your rating"
                )}
              </div>
            </div>

            <div className="mt-7">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="comment" className="eyebrow text-accent">
                  Step 2 · Your comment
                </label>
                <span className="hidden items-center gap-1.5 text-[12px] text-muted sm:inline-flex">
                  <ChatIcon className="h-3.5 w-3.5" />
                  What did you order?
                </span>
              </div>
              <textarea
                id="comment"
                name="comment"
                rows={5}
                value={comment}
                disabled={submitting}
                onChange={(event) => setComment(event.target.value)}
                placeholder="The paneer burrito was…"
                className="mt-3 w-full resize-none rounded-[22px] border border-line bg-white px-5 py-4 text-[16px] leading-7 text-ink transition-colors placeholder:text-[#A49787] focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10 disabled:opacity-60"
              />
            </div>

            {submitError ? (
              <p
                role="alert"
                className="mt-5 rounded-[18px] border border-[#E7C2AE] bg-[#FAE8DD] px-4 py-3 text-[14px] leading-6 text-[#8B371B]"
              >
                {submitError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitDisabled}
              className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-[15px] font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:bg-[#E5D9C9] disabled:text-[#9B8D7C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {submitting ? "Submitting…" : "Submit"}
              <ArrowRightIcon className="h-[18px] w-[18px]" />
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[12px] leading-5 text-muted">
              <ShieldIcon className="h-4 w-4 shrink-0 text-leaf" />
              Your review goes straight to the restaurant page.
            </p>
          </form>
        </section>
      </div>

      <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-center text-[11px] leading-5 text-muted sm:flex-row sm:text-left">
        <span className="inline-flex items-center gap-1.5">
          <LeafIcon className="h-3.5 w-3.5 text-leaf" />
          Zomato Lite · One review at a time.
        </span>
        <span>
          Photo:{" "}
          <a
            href="https://unsplash.com/photos/a-sandwich-on-a-cutting-board-UEuZZIl6vg4"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-line underline-offset-2 transition-colors hover:text-ink"
          >
            Andrew Relf
          </a>{" "}
          (Unsplash)
        </span>
      </footer>
    </main>
  );
}
