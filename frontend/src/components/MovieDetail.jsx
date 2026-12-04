import React from "react";
import RatingBadge from "./RatingBadge.jsx";

// Full details for one movie, with a button to return to the list.
export default function MovieDetail({ movie, onBack }) {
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

      <div className="mt-3">
        <RatingBadge rating={movie.averageRating} />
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
      </dl>
    </div>
  );
}