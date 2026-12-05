import React, { useEffect, useState } from "react";
import MovieCard from "./MovieCard.jsx";
import MovieDetail from "./MovieDetail.jsx";
import { getMovies } from "../api/movies.js";
import { rentMovie } from "../api/rentals.js";
import { submitReview } from "../api/reviews.js";
import { SORT_OPTIONS, filterAndSortMovies } from "../utils/filterMovies.js";

// Lists movies as a grid of cards with search and sorting.
// Clicking a card shows that movie's details.
// Movies are loaded through getMovies() in src/api/movies.js.
// When canRent is true (Members), the detail view has a Rent button.
// When canReview is true (Members), the detail view has a review form.
export default function MovieList({ canRent = false, canReview = false }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title-asc");

  useEffect(() => {
    let cancelled = false;

    getMovies()
      .then((data) => {
        if (!cancelled) {
          setMovies(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Could not load movies");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Rents a movie, then marks it unavailable in the list and detail view.
  async function handleRent(movie) {
    const rental = await rentMovie(movie.id);
    setMovies((current) =>
      current.map((m) => (m.id === movie.id ? { ...m, available: false } : m))
    );
    setSelected((current) =>
      current && current.id === movie.id
        ? { ...current, available: false }
        : current
    );
    return rental;
  }

  // Submits a review, then updates the movie's average rating and review count.
  async function handleReview(movie, review) {
    const result = await submitReview(movie.id, review);
    const changes = {
      averageRating: result.averageRating,
      reviewCount: result.reviewCount,
      reviewed: true,
    };
    setMovies((current) =>
      current.map((m) => (m.id === movie.id ? { ...m, ...changes } : m))
    );
    setSelected((current) =>
      current && current.id === movie.id ? { ...current, ...changes } : current
    );
    return result;
  }

  if (selected) {
    return (
      <MovieDetail
        movie={selected}
        onBack={() => setSelected(null)}
        canRent={canRent}
        onRent={handleRent}
        canReview={canReview}
        onReview={handleReview}
      />
    );
  }

  if (loading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading movies...</p>;
  }

  if (error) {
    return <p className="py-8 text-center text-sm text-red-600">{error}</p>;
  }

  const visibleMovies = filterAndSortMovies(movies, search, sortBy);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, director or actor"
          aria-label="Search movies"
          className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:outline-none"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort movies"
          className="rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {visibleMovies.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          No movies match your search.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibleMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} onSelect={setSelected} />
          ))}
        </div>
      )}
    </div>
  );
}