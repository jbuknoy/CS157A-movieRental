import React, { useState } from "react";
import MovieCard from "./MovieCard.jsx";
import MovieDetail from "./MovieDetail.jsx";
import placeholderMovies from "../data/placeholderMovies.js";

// Lists movies as a grid of cards. Clicking a card shows that movie's details.
// Uses placeholder test data by default; next step is live data from the backend.
export default function MovieList({ movies = placeholderMovies }) {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return <MovieDetail movie={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onSelect={setSelected} />
      ))}
    </div>
  );
}