import React from "react";
import RatingBadge from "./RatingBadge.jsx";

export default function MovieCard({ movie, onSelect }) {
  return <button type="button" onClick={() => onSelect(movie)} className="movie-card">
    <div className="mb-5 flex w-full items-start justify-between gap-3">
      <h2 className="text-xl leading-snug">{movie.title}</h2>
      <span className="pt-1 text-sm text-slate-500">{movie.releaseYear}</span>
    </div>
    <p className="mb-6 text-sm leading-relaxed text-slate-600">{movie.description}</p>
    <p className="mt-auto text-sm text-slate-500">{movie.director}</p>
    <div className="mt-5 flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
      <div className="flex items-center gap-2">
        <RatingBadge rating={movie.averageRating} />
        {movie.review_count > 0 && <span className="text-xs text-slate-500">{movie.review_count} {movie.review_count === 1 ? "review" : "reviews"}</span>}
      </div>
      <span className="text-sm">{movie.copies_available ? `$${movie.rental_price} / ${movie.rental_days} days` : "Rented out"}</span>
    </div>
  </button>;
}
