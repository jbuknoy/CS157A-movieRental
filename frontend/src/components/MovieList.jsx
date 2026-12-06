import React, { useEffect, useState } from "react";
import MovieCard from "./MovieCard.jsx";
import MovieDetail from "./MovieDetail.jsx";
import { getMovies } from "../api/movies.js";
import { SORT_OPTIONS, filterAndSortMovies } from "../utils/filterMovies.js";

// Lists movies as a grid of cards with search and sorting.
// Clicking a card shows that movie's details.
// Movies are loaded through getMovies() in src/api/movies.js.
export default function MovieList({ role, revision, onChange }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("title-asc");
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setError(null);
    setLoading(true);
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
  }, [revision]);

  if (selected) {
    return <MovieDetail movie={movies.find((movie) => movie.id === selected.id) || selected} role={role} onChange={onChange} onBack={() => setSelected(null)} />;
  }

  if (loading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading movies...</p>;
  }

  if (error) {
    return <p className="py-8 text-center text-sm text-red-600">{error}</p>;
  }

  const visibleMovies = filterAndSortMovies(availableOnly ? movies.filter((movie) => movie.copies_available > 0) : movies, search, sortBy);

  return (
    <div>
      <label className="mb-4 flex items-center gap-2 text-sm"><input type="checkbox" checked={availableOnly} onChange={(event) => setAvailableOnly(event.target.checked)} />Available copies only</label>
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
