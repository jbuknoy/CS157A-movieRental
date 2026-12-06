import React from "react";
import RatingBadge from "./RatingBadge.jsx";

// Displays a single movie as a clickable card with its details.
export default function MovieCard({ movie, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(movie)}
      className="w-full rounded-lg border border-slate-200 bg-white p-5 text-left shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">
          {movie.title}
        </h2>
        <span className="text-sm text-slate-500">{movie.releaseYear}</span>
      </div>

      <p className="mt-2 text-sm text-slate-600">{movie.description}</p>

      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex gap-2">
          <dt className="text-slate-500">Director:</dt>
          <dd className="text-slate-800">{movie.director}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-slate-500">Starring:</dt>
          <dd className="text-slate-800">{movie.leadActor}</dd>
        </div>
      </dl>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-2">
          <RatingBadge rating={movie.averageRating} />
          {movie.copies_available === 0 && <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">Rented out</span>}
        </div>
        <p className="mt-2 text-sm text-slate-600">${movie.rental_price} for {movie.rental_days} days · {movie.copies_available} available</p>
      </div>
    </button>
  );
}
