import React from "react";

// Displays a single movie as a card.
export default function MovieCard({ movie }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <h2 className="text-base font-semibold text-slate-900">{movie.title}</h2>
    </div>
  );
}