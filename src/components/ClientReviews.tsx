"use client";

import React, { useEffect, useMemo, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PublicReview {
  id: string;
  displayName: string;
  comment: string;
  rating: number;
  createdAt: string;
}

interface ReviewListResponse {
  reviews: PublicReview[];
  reviewCount: number;
  averageRating: number;
}

interface ReviewSubmissionResponse {
  review?: PublicReview | null;
  error?: string;
}

function isPublicReview(value: unknown): value is PublicReview {
  if (typeof value !== "object" || value === null) return false;
  const review = value as Record<string, unknown>;
  return (
    typeof review.id === "string" &&
    typeof review.displayName === "string" &&
    typeof review.comment === "string" &&
    typeof review.rating === "number" &&
    Number.isInteger(review.rating) &&
    review.rating >= 1 &&
    review.rating <= 5 &&
    typeof review.createdAt === "string"
  );
}

function isReviewListResponse(value: unknown): value is ReviewListResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Record<string, unknown>;
  return (
    Array.isArray(response.reviews) &&
    response.reviews.every(isPublicReview) &&
    typeof response.reviewCount === "number" &&
    Number.isInteger(response.reviewCount) &&
    typeof response.averageRating === "number" &&
    Number.isFinite(response.averageRating)
  );
}

function isReviewSubmissionResponse(
  value: unknown,
): value is ReviewSubmissionResponse {
  if (typeof value !== "object" || value === null) return false;
  const response = value as Record<string, unknown>;
  return (
    (response.review === undefined ||
      response.review === null ||
      isPublicReview(response.review)) &&
    (response.error === undefined || typeof response.error === "string")
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className="w-4 h-4"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.2}
      aria-hidden="true"
    >
      <path d="M10 1.5l2.59 5.25 5.79.84-4.19 4.08.99 5.77L10 14.77l-5.18 2.67.99-5.77L1.62 7.59l5.79-.84L10 1.5z" />
    </svg>
  );
}

function StarRow({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <div
      className={`flex items-center gap-0.5 text-ust-gold ${className}`}
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, index) => (
        <StarIcon key={index} filled={index < rating} />
      ))}
    </div>
  );
}

function chunkArray<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size));
  }
  return chunks;
}

function formatReviewDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-PH", { dateStyle: "medium" }).format(date);
}

export default function ClientReviews() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [reviewCount, setReviewCount] = useState(0);
  const [averageRating, setAverageRating] = useState(0);
  const [itemsPerSlide, setItemsPerSlide] = useState(1);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);
  const [consentToPublish, setConsentToPublish] = useState(false);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadReviews() {
      try {
        const response = await fetch("/api/reviews", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Reviews are unavailable right now.");
        }
        const payload: unknown = await response.json();
        if (!isReviewListResponse(payload)) {
          throw new Error("The review service returned an invalid response.");
        }
        setReviews(payload.reviews);
        setReviewCount(payload.reviewCount);
        setAverageRating(payload.averageRating);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "Reviews could not be loaded.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadReviews();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    function updateItemsPerSlide() {
      const width = window.innerWidth;
      setItemsPerSlide(width >= 1024 ? 3 : width >= 768 ? 2 : 1);
    }
    updateItemsPerSlide();
    window.addEventListener("resize", updateItemsPerSlide);
    return () => window.removeEventListener("resize", updateItemsPerSlide);
  }, []);

  const slides = useMemo(
    () => chunkArray(reviews, itemsPerSlide),
    [itemsPerSlide, reviews],
  );

  useEffect(() => {
    if (slideIndex >= slides.length) setSlideIndex(0);
  }, [slideIndex, slides.length]);

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const intervalId = setInterval(() => {
      setSlideIndex((current) => (current + 1) % slides.length);
    }, 4500);
    return () => clearInterval(intervalId);
  }, [isPaused, slides.length]);

  function showPreviousSlide() {
    if (slides.length > 1) {
      setSlideIndex((current) => (current - 1 + slides.length) % slides.length);
    }
  }

  function showNextSlide() {
    if (slides.length > 1) {
      setSlideIndex((current) => (current + 1) % slides.length);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setSubmitMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          comment,
          rating,
          consentToPublish,
          companyWebsite,
        }),
      });
      const payload: unknown = await response.json();
      if (!isReviewSubmissionResponse(payload)) {
        throw new Error("The review service returned an invalid response.");
      }
      if (!response.ok) {
        setSubmitError(payload.error ?? "Your review could not be submitted.");
        return;
      }

      const submittedReview = payload.review;
      if (submittedReview) {
        setReviews((current) => [submittedReview, ...current].slice(0, 100));
        setAverageRating((current) =>
          (current * reviewCount + submittedReview.rating) / (reviewCount + 1),
        );
        setReviewCount((current) => current + 1);
        setSubmitMessage("Thank you. Your review is now visible.");
      } else {
        setSubmitMessage("Thank you for sharing your feedback.");
      }
      setDisplayName("");
      setComment("");
      setRating(5);
      setConsentToPublish(false);
      setCompanyWebsite("");
      setShowForm(false);
      setSlideIndex(0);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Your review could not be submitted right now.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="bg-background py-14" aria-labelledby="client-reviews-title">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="client-reviews-title"
              className="mb-1 text-xl font-semibold text-tiger-brown"
            >
              Client Reviews
            </h2>
            <div className="flex items-center gap-2">
              {reviewCount > 0 ? (
                <>
                  <span className="text-sm font-medium text-tiger-brown">
                    {averageRating.toFixed(1)} / 5
                  </span>
                  <StarRow rating={Math.round(averageRating)} />
                  <span className="text-xs text-muted-foreground">
                    Based on {reviewCount} {reviewCount === 1 ? "review" : "reviews"}
                  </span>
                </>
              ) : (
                <span className="text-xs text-muted-foreground">
                  No reviews yet
                </span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowForm((current) => !current);
              setSubmitError("");
              setSubmitMessage("");
            }}
            className="rounded-md border border-tiger-brown px-4 py-2 text-sm font-medium text-tiger-brown transition-colors hover:bg-tiger-brown hover:text-white"
          >
            {showForm ? "Close review form" : "Add a review"}
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={submitReview}
            className="mb-8 rounded-lg border border-border bg-card p-5 shadow-sm"
          >
            <h3 className="mb-1 text-lg font-semibold text-tiger-brown">
              Share your experience
            </h3>
            <p className="mb-5 text-sm text-muted-foreground">
              No account needed. Use a first name or display name; your review is
              published immediately.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Display name
                <input
                  required
                  minLength={1}
                  maxLength={40}
                  autoComplete="nickname"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-2 font-normal"
                  placeholder="First name or nickname"
                />
              </label>

              <fieldset>
                <legend className="mb-1.5 text-sm font-medium">
                  Your rating
                </legend>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={rating === value}
                      aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                      onClick={() => setRating(value)}
                      className="rounded p-1 text-ust-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <StarIcon filled={value <= rating} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-muted-foreground">
                    {rating} / 5
                  </span>
                </div>
              </fieldset>
            </div>

            <label className="mt-4 flex flex-col gap-1.5 text-sm font-medium">
              Review
              <textarea
                required
                minLength={10}
                maxLength={500}
                rows={4}
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className="resize-y rounded-md border border-input bg-background px-3 py-2 font-normal"
                placeholder="Tell others about your experience (10–500 characters)"
              />
              <span className="text-right text-xs font-normal text-muted-foreground">
                {comment.length} / 500
              </span>
            </label>

            <div
              aria-hidden="true"
              className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
            >
              <label htmlFor="review-company-website">Leave this field empty</label>
              <input
                id="review-company-website"
                tabIndex={-1}
                autoComplete="off"
                value={companyWebsite}
                onChange={(event) => setCompanyWebsite(event.target.value)}
              />
            </div>

            <label className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
              <input
                required
                type="checkbox"
                checked={consentToPublish}
                onChange={(event) => setConsentToPublish(event.target.checked)}
                className="mt-1 accent-ust-gold"
              />
              <span>
                I agree to display my chosen name, rating, and review publicly.
                Please do not include sensitive personal information.
              </span>
            </label>

            {submitError && (
              <p className="mt-3 text-sm text-destructive" role="alert">
                {submitError}
              </p>
            )}
            {submitMessage && (
              <p className="mt-3 text-sm text-green-700" role="status">
                {submitMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 rounded-md bg-ust-gold px-5 py-2.5 text-sm font-semibold text-tiger-brown transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Submitting..." : "Submit review"}
            </button>
          </form>
        )}

        {loadError && (
          <p className="mb-4 text-sm text-destructive" role="alert">
            {loadError}
          </p>
        )}
        {isLoading ? (
          <p className="text-sm text-muted-foreground" role="status">
            Loading reviews...
          </p>
        ) : reviews.length === 0 ? (
          <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            Be the first to share a review.
          </p>
        ) : (
          <div
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative"
          >
            <div className="sr-only" aria-live="polite">
              Showing slide {slideIndex + 1} of {slides.length}
            </div>

            <button
              type="button"
              aria-label="Previous review"
              onClick={showPreviousSlide}
              disabled={slides.length <= 1}
              className="absolute -left-5 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-tiger-brown transition-colors hover:border-ust-gold/50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-30 md:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next review"
              onClick={showNextSlide}
              disabled={slides.length <= 1}
              className="absolute -right-5 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white text-tiger-brown transition-colors hover:border-ust-gold/50 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-30 md:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500"
                style={{
                  width: `${slides.length * 100}%`,
                  transform: `translateX(-${slideIndex * (100 / slides.length)}%)`,
                }}
              >
                {slides.map((slide, slideNumber) => (
                  <div
                    key={slideNumber}
                    className="flex w-full gap-4 px-1 md:px-0"
                  >
                    {slide.map((review) => (
                      <article key={review.id} className="min-w-0 flex-1">
                        <div className="flex h-full flex-col gap-2 rounded-md border border-gray-100 bg-card p-4">
                          <StarRow rating={review.rating} />
                          <p className="text-xs text-muted-foreground">
                            {review.displayName}, {formatReviewDate(review.createdAt)}
                          </p>
                          <p className="line-clamp-4 text-sm leading-snug text-foreground">
                            {review.comment}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-3 md:hidden">
              <button
                type="button"
                aria-label="Previous review"
                onClick={showPreviousSlide}
                disabled={slides.length <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-tiger-brown disabled:opacity-30"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next review"
                onClick={showNextSlide}
                disabled={slides.length <= 1}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-gray-200 bg-white text-tiger-brown disabled:opacity-30"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSlideIndex(index)}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${
                    index === slideIndex
                      ? "bg-ust-gold"
                      : "bg-muted-foreground/25"
                  }`}
                  aria-label={`Go to slide ${index + 1} of ${slides.length}`}
                  aria-current={index === slideIndex}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
