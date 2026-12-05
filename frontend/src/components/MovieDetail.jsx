import React, { useState } from "react";
import RatingBadge from "./RatingBadge.jsx";
import ReviewForm from "./ReviewForm.jsx";

// Full details for one movie, with a button to return to the list.
// When canRent is true (Members), shows a Rent button.
// When canReview is true (Members), shows a review form.
export default function MovieDetail({
  movie,
  onBack,
  canRent = false,
  onRent,
  canReview = false,
  onReview,
}) {
  const [renting, setRenting] = useState(false);
  const [error, setError] = useState(null);
  const [rental, setRental] = useState(null);

  async function handleRent() {
    setRenting(true);
    setError(null);
    try {
      setRental(await onRent(movie));
    } catch (err) {
      setError(err.message || "Could not rent this movie");
    } finally {
      setRenting(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        &larr; Back to movies
      </button>

      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-semibold text-slate-900">
          {movie.title}
        </h2>
        <span className="text-slate-500">{movie.releaseYear}</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <RatingBadge rating={movie.averageRating} />
        {movie.reviewCount > 0 && (
          <span className="text-sm text-slate-500">
            {movie.reviewCount} {movie.reviewCount === 1 ? "review" : "reviews"}
          </span>
        )}
      </div>

      <p className="mt-4 text-slate-700">{movie.description}</p>

      <dl className="mt-6 space-y-2">
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Director</dt>
          <dd className="text-slate-900">{movie.director}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Starring</dt>
          <dd className="text-slate-900">{movie.leadActor}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Released</dt>
          <dd className="text-slate-900">{movie.releaseYear}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Rental</dt>
          <dd className="text-slate-900">
            ${movie.rentalPrice.toFixed(2)} for {movie.rentLengthDays} days
          </dd>
        </div>
      </dl>

      {canRent && (
        <div className="mt-6">
          <button
            type="button"
            onClick={handleRent}
            disabled={renting || !movie.available}
            className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {renting
              ? "Renting..."
              : movie.available
              ? `Rent for $${movie.rentalPrice.toFixed(2)}`
              : "Currently rented"}
          </button>

          {rental && (
            <p className="mt-3 text-sm text-green-700">
              Rented! Due back on{" "}
              {new Date(rental.dueAt).toLocaleDateString()}.
            </p>
          )}
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </div>
      )}

      {canReview &&
        (movie.reviewed ? (
          <p className="mt-8 border-t border-slate-200 pt-6 text-sm text-green-700">
            Thanks! You have reviewed this movie.
          </p>
        ) : (
          <ReviewForm onSubmit={(review) => onReview(movie, review)} />
        ))}
    </div>
  );
}