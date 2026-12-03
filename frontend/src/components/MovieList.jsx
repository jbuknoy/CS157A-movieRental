import React from "react";
import placeholderMovies from "../data/placeholderMovies.js";

// First React component: lists movie titles from placeholder test data.
// Next step: accept live movies from the Django backend instead.
export default function MovieList({ movies = placeholderMovies }) {
  return (
    <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
      {movies.map((movie) => (
        <li key={movie.id} className="px-4 py-3 text-slate-800">
          {movie.title}
        </li>
      ))}
    </ul>
  );
}
