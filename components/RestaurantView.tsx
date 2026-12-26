"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { formatDate, formatRating, formatReviewCount } from "@/lib/format";
import type { RestaurantPageData } from "@/lib/types";
import { SiteHeader } from "./Brand";
import {
  ArrowRightIcon,
  CalendarIcon,
  ChatIcon,
  ChiliIcon,
  LeafIcon,
  MapPinIcon,
  PenIcon,
  QuoteIcon,
  SparkleIcon,
  UtensilsIcon,
} from "./Icons";
import { StarIcon } from "./StarIcon";
import { Stars } from "./Stars";

type LoadStatus = "loading" | "ready" | "not-found" | "error";

const primaryLinkClass =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-cream transition-colors hover:bg-[#342b23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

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
    <main className="mx-auto flex min-h-screen w-full max-w-[1060px] flex-col px-5 pb-12 pt-6 sm:px-8 sm:pt-8">
      <SiteHeader />
      <div className="flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-xl rounded-[32px] border border-line bg-surface px-6 py-10 text-center sm:px-12 sm:py-14">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <UtensilsIcon className="h-7 w-7" />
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

function FooterCredits() {
  return (
    <footer className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-center text-[11px] leading-5 text-muted sm:flex-row sm:text-left">
      <span className="inline-flex items-center gap-1.5">
        <LeafIcon className="h-3.5 w-3.5 text-leaf" />
        Zomato Lite · Facts stored, answers computed fresh.
      </span>
      <span>
        Photos:{" "}
        <a
          href="https://unsplash.com/photos/a-burrito-cut-in-half-on-a-plate-BqV9zOdio6A"
          target="_blank"
          rel="noreferrer"
          className="underline decoration-line underline-offset-2 transition-colors hover:text-ink"
        >
          Snappr
        </a>{" "}
        (Unsplash) ·{" "}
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
        className="mx-auto min-h-screen w-full max-w-[1060px] px-5 pb-20 pt-6 sm:px-8 sm:pt-8"
      >
        <SiteHeader />
        <div className="mt-10 grid animate-pulse items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="h-8 w-44 rounded-full bg-line" />
            <div className="mt-6 h-16 w-4/5 rounded-2xl bg-line" />
            <div className="mt-3 h-16 w-3/5 rounded-2xl bg-line" />
            <div className="mt-6 h-5 w-full max-w-md rounded-full bg-line/80" />
            <div className="mt-3 h-5 w-2/3 rounded-full bg-line/80" />
          </div>
          <div className="aspect-[4/3] rounded-[34px] bg-accent-soft" />
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-[370px_1fr]">
          <div className="h-[390px] rounded-[30px] bg-ink/85" />
          <div className="h-[280px] rounded-[28px] bg-surface" />
        </div>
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
            <ArrowRightIcon className="h-4 w-4" />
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
  const nameWords = data.name.trim().split(/\s+/);
  const hasMultipleWords = nameWords.length > 1;
  const firstPartOfName = hasMultipleWords
    ? nameWords.slice(0, -1).join(" ")
    : data.name;
  const lastPartOfName = hasMultipleWords ? nameWords[nameWords.length - 1] : "";

  return (
    <main className="mx-auto w-full max-w-[1060px] px-5 pb-14 pt-6 sm:px-8 sm:pb-16 sm:pt-8">
      <SiteHeader label={data.area} icon="pin" />

      <section className="relative mt-8 grid items-center gap-10 pb-6 lg:mt-11 lg:grid-cols-[1.03fr_0.97fr] lg:gap-12 lg:pb-7">
        <div className="relative z-10">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#E4D3BC] bg-surface px-3.5 py-2 text-[12px] font-medium text-ink-soft">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-saffron-soft text-accent">
              <UtensilsIcon className="h-3.5 w-3.5" />
            </span>
            {data.cuisine} kitchen
            <span className="h-1 w-1 rounded-full bg-[#C8B7A2]" />
            <MapPinIcon className="h-3.5 w-3.5 text-accent" />
            {data.area}
          </div>

          <h1 className="mt-5 font-display text-[54px] font-semibold leading-[0.93] tracking-[-0.045em] text-ink sm:text-[68px] lg:text-[76px]">
            {hasMultipleWords ? (
              <>
                {firstPartOfName}{" "}
                <span className="block italic text-accent">{lastPartOfName}</span>
              </>
            ) : (
              data.name
            )}
          </h1>

          <p className="mt-6 max-w-lg text-[16px] leading-7 text-ink-soft sm:text-[17px] sm:leading-8">
            See what diners really thought of this {data.cuisine} kitchen in{" "}
            {data.area} — then pull up a chair and add your own review.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-saffron-soft text-accent">
                <ChatIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[13px] leading-5 text-muted">
                <strong className="block text-[15px] font-semibold text-ink">
                  {formatReviewCount(data.totalReviews)}
                </strong>
                on the board
              </span>
            </div>
            <span className="hidden h-9 w-px bg-line sm:block" />
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leaf-soft text-leaf">
                <LeafIcon className="h-[18px] w-[18px]" />
              </span>
              <span className="text-[13px] leading-5 text-muted">
                <strong className="block text-[15px] font-semibold text-ink">
                  {data.cuisine} kitchen
                </strong>
                {data.area}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-3 translate-y-3 rotate-[2deg] rounded-[34px] bg-saffron"
          />
          <SparkleIcon className="absolute -right-3 -top-5 z-10 h-10 w-10 rotate-12 text-saffron sm:-right-4 sm:h-12 sm:w-12" />
          <ChiliIcon className="absolute -left-4 bottom-14 z-10 hidden h-12 w-12 -rotate-[18deg] text-accent drop-shadow-sm sm:block" />

          <div className="relative aspect-[4/3] overflow-hidden rounded-[34px] border-[5px] border-surface bg-accent-soft shadow-[0_26px_60px_-28px_rgba(72,45,20,0.55)]">
            <Image
              src="/images/burrito-plate.jpg"
              alt="Two halves of a toasted burrito filled with rice, beans, cheese and meat on a terracotta plate with tortilla chips, guacamole and a spiced drink"
              fill
              priority
              sizes="(min-width: 1024px) 500px, (min-width: 640px) 560px, 100vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-5 left-4 z-10 flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 shadow-[0_18px_40px_-20px_rgba(72,45,20,0.6)] sm:left-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent text-white">
              <StarIcon filled className="h-5 w-5 text-saffron" />
            </span>
            <div>
              {data.averageRating !== null ? (
                <>
                  <p className="font-display text-[24px] font-semibold leading-none text-ink">
                    {formatRating(data.averageRating)}
                    <span className="ml-1 font-sans text-[12px] font-medium text-muted">
                      / 5
                    </span>
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-muted">
                    {formatReviewCount(data.totalReviews)}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-[20px] font-semibold leading-none text-ink">
                    Fresh start
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-muted">
                    No reviews yet
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)] lg:items-start lg:gap-7">
        <aside
          aria-label="Rating summary"
          className="relative overflow-hidden rounded-[30px] bg-ink p-6 text-cream sm:p-7 lg:sticky lg:top-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-5 -top-5 h-28 w-28 rounded-full border border-white/10"
          />
          <div className="relative flex items-center justify-between gap-3">
            <p className="eyebrow text-saffron">Diner rating</p>
            <span className="rounded-full border border-white/15 px-2.5 py-1 text-[11px] text-cream/60">
              Live tally
            </span>
          </div>

          {data.averageRating !== null ? (
            <>
              <div className="relative mt-6 flex items-center gap-5">
                <div
                  className="grid h-[132px] w-[132px] shrink-0 place-items-center rounded-full"
                  style={{
                    background: `conic-gradient(var(--color-saffron) ${data.averagePercent}%, rgba(255,255,255,0.12) 0)`,
                  }}
                >
                  <div className="flex h-[108px] w-[108px] flex-col items-center justify-center rounded-full bg-ink">
                    {/* Backend-computed average. The page only formats and prints it. */}
                    <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.03em] text-cream">
                      {formatRating(data.averageRating)}
                    </span>
                    <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-cream/55">
                      out of 5
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-[26px] font-medium leading-[1.12] text-cream">
                    What diners say.
                  </p>
                  <p className="mt-2 text-[13px] leading-6 text-cream/65">
                    Averaged fresh from {formatReviewCount(data.totalReviews)} —
                    never stored as a column.
                  </p>
                </div>
              </div>

              <div className="relative mt-7 border-t border-white/10 pt-6">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-cream/80">Rating mix</span>
                  <span className="text-cream/50">Reviews</span>
                </div>
                <div className="mt-4 space-y-3">
                  {data.ratingBreakdown.map((item) => (
                    <div
                      key={item.stars}
                      className="grid grid-cols-[34px_1fr_24px] items-center gap-3"
                    >
                      <span className="flex items-center gap-1 text-[12px] font-medium text-cream/75">
                        {item.stars}
                        <StarIcon filled className="h-3 w-3 text-saffron" />
                      </span>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-saffron"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                      <span className="text-right text-[12px] tabular-nums text-cream/55">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-5 flex items-start gap-2 text-[11px] leading-5 text-cream/45">
                  <SparkleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-saffron/70" />
                  Bars show each star rating’s share of all reviews.
                </p>
              </div>
            </>
          ) : (
            <div className="relative mt-6">
              <div className="flex items-center gap-5">
                <div className="grid h-[112px] w-[112px] shrink-0 place-items-center rounded-full border border-dashed border-white/25 text-cream/50">
                  <StarIcon filled={false} className="h-10 w-10" />
                </div>
                <div>
                  <p className="font-display text-[28px] leading-tight text-cream">
                    No rating yet.
                  </p>
                  <p className="mt-2 text-[13px] leading-6 text-cream/60">
                    The first review will light up this board.
                  </p>
                </div>
              </div>
            </div>
          )}
        </aside>

        <div className="min-w-0">
          {latestReview ? (
            <>
              <section aria-labelledby="latest-review-heading">
                <div className="mb-3 flex items-center justify-between gap-3 px-1">
                  <h2
                    id="latest-review-heading"
                    className="eyebrow inline-flex items-center gap-2 text-accent"
                  >
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-50" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                    </span>
                    Latest review
                  </h2>
                  <span className="text-[12px] text-muted">Newest first</span>
                </div>

                <article className="relative overflow-hidden rounded-[28px] border border-[#EACFBA] bg-[#FFF8EF] p-6 sm:p-8">
                  <QuoteIcon className="pointer-events-none absolute -right-3 -top-3 h-28 w-28 text-accent/[0.07]" />
                  <div className="relative flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-[#EFD8C4] bg-surface px-3 py-1.5">
                      <Stars rating={latestReview.rating} size="md" />
                      <span className="text-[12px] font-semibold text-ink">
                        {latestReview.rating} out of 5
                      </span>
                    </div>
                    <time
                      dateTime={latestReview.createdAt}
                      className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted"
                    >
                      <CalendarIcon className="h-3.5 w-3.5" />
                      {formatDate(latestReview.createdAt)}
                    </time>
                  </div>
                  <p className="relative mt-5 font-display text-[25px] font-medium leading-[1.35] tracking-[-0.015em] text-ink sm:text-[29px]">
                    “{latestReview.comment}”
                  </p>
                  <div className="relative mt-6 flex items-center gap-2 border-t border-[#EEDCCB] pt-4 text-[12px] text-muted">
                    <SparkleIcon className="h-4 w-4 text-accent" />
                    Fresh on the board — this is the newest note.
                  </div>
                </article>
              </section>

              {data.reviews.length > 0 ? (
                <section aria-labelledby="earlier-reviews-heading" className="mt-8">
                  <div className="mb-3 flex items-center justify-between gap-3 px-1">
                    <h2
                      id="earlier-reviews-heading"
                      className="eyebrow text-muted"
                    >
                      Earlier reviews
                    </h2>
                    <span className="text-[12px] text-muted">
                      {formatReviewCount(data.reviews.length)}
                    </span>
                  </div>
                  <ol className="space-y-3">
                    {data.reviews.map((review) => (
                      <li
                        key={review.id}
                        className="rounded-[22px] border border-line bg-surface p-5 transition-colors hover:border-[#D8C4AC] sm:p-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
                              <QuoteIcon className="h-4 w-4" />
                            </span>
                            <Stars rating={review.rating} />
                            <span className="text-[12px] font-semibold text-ink-soft">
                              {review.rating} / 5
                            </span>
                          </div>
                          <time
                            dateTime={review.createdAt}
                            className="inline-flex items-center gap-1.5 text-[12px] text-muted"
                          >
                            <CalendarIcon className="h-3.5 w-3.5" />
                            {formatDate(review.createdAt)}
                          </time>
                        </div>
                        <p className="mt-4 text-[16px] leading-7 text-ink-soft">
                          {review.comment}
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}
            </>
          ) : (
            <section className="relative overflow-hidden rounded-[28px] border border-dashed border-[#D6C2AA] bg-surface px-6 py-10 text-center sm:px-10 sm:py-14">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-saffron-soft text-accent">
                <ChatIcon className="h-8 w-8" />
              </div>
              <p className="eyebrow mt-6 text-accent">First seat at the table</p>
              <h2 className="mt-3 font-display text-[34px] font-semibold leading-tight tracking-[-0.025em] text-ink">
                No reviews yet.
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-[15px] leading-7 text-muted">
                Be the first person to share what you thought of {data.name}.
              </p>
            </section>
          )}

          <section className="relative mt-8 overflow-hidden rounded-[28px] bg-accent p-6 text-white sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full border-[28px] border-white/10"
            />
            <ChiliIcon className="pointer-events-none absolute -bottom-4 right-5 h-28 w-28 -rotate-12 text-white/15" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-sm">
                <p className="eyebrow text-white/65">Your turn</p>
                <h2 className="mt-2 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.02em] sm:text-[34px]">
                  {latestReview ? "Tried it? Tell it straight." : "Be the first to review."}
                </h2>
                <p className="mt-2.5 text-[14px] leading-6 text-white/80">
                  {latestReview
                    ? "Your stars and words will appear right here on the restaurant page."
                    : "Pick your stars and share a note — it only takes a minute."}
                </p>
              </div>
              <Link
                href={`/review/${restaurantId}`}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-6 text-[14px] font-semibold text-cream transition-colors hover:bg-[#342b23] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-accent"
              >
                <PenIcon className="h-4 w-4" />
                {latestReview ? "Write a review" : "Write the first review"}
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>
      </section>

      <FooterCredits />
    </main>
  );
}
