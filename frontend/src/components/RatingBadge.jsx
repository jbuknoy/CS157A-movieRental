import React from "react";

// Shows a movie's average rating out of 10, or a message if it has none yet.
export default function RatingBadge({ rating }) {
  if (rating === null || rating === undefined) {
    return <span className="text-sm text-slate-400">No ratings yet</span>;
  }

  return (
    <span className="inline-flex items-center rounded bg-amber-100 px-2 py-0.5 text-sm font-medium text-amber-800">
      {Number(rating).toFixed(1)} / 10
    </span>
  );
}