import React from "react";
import MovieCard from "./MovieCard.jsx";
import placeholderMovies from "../data/placeholderMovies.js";

// Lists movies as a grid of cards, using placeholder test data by default.
// Next step: accept live movies from the backend instead.
export default function MovieList({ movies = placeholderMovies }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}