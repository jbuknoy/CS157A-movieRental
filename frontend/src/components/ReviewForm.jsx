import React, { useState } from "react";
import { MAX_REVIEW_LENGTH, validateReview } from "../utils/validateReview.js";

// Form for rating a movie (1.0 to 10.0) with an optional comment.
// onSubmit receives { rating, reviewText } and may throw an Error.
export default function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError(null);

    const result = validateReview(rating, reviewText);
    setErrors(result.errors);
    if (!result.value) return;

    setSubmitting(true);
    try {
      await onSubmit(result.value);
    } catch (err) {
      setServerError(err.message || "Could not submit your review");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mt-8 border-t border-slate-200 pt-6"
    >
      <h3 className="text-base font-semibold text-slate-900">
        Rate this movie
      </h3>

      <div className="mt-3">
        <label htmlFor="review-rating" className="block text-sm text-slate-700">
          Rating (1.0 to 10.0)
        </label>
        <input
          id="review-rating"
          type="number"
          step="0.1"
          min="1"
          max="10"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="mt-1 w-28 rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
        />
        {errors.rating && (
          <p className="mt-1 text-sm text-red-600">{errors.rating}</p>
        )}
      </div>

      <div className="mt-4">
        <label htmlFor="review-text" className="block text-sm text-slate-700">
          Comment (optional)
        </label>
        <textarea
          id="review-text"
          rows={3}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
        />
        <p className="mt-1 text-xs text-slate-400">
          {reviewText.length} / {MAX_REVIEW_LENGTH}
        </p>
        {errors.reviewText && (
          <p className="mt-1 text-sm text-red-600">{errors.reviewText}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-4 rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {submitting ? "Submitting..." : "Submit review"}
      </button>
      {serverError && (
        <p className="mt-3 text-sm text-red-600">{serverError}</p>
      )}
    </form>
  );
}
