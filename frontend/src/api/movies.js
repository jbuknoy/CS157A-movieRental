import placeholderMovies from "../data/placeholderMovies.js";
import { isMovieRented } from "./rentals.js";
import { getReviewState } from "./reviews.js";

// All movie-related backend calls live here, so components never need to know
// where the data comes from.
//
// Right now this returns placeholder data, with availability and ratings taken
// from the placeholder rentals and reviews so the list stays consistent when
// you move between pages. When the backend is ready, replace the body of
// getMovies with a real request, for example:
//
//   const response = await fetch("/api/movies");
//   if (!response.ok) throw new Error("Could not load movies");
//   return response.json();
//
// If the API uses database-style names (movie_title, lead_actor, ...), map
// them to the names the components use (title, leadActor, ...) here.
export async function getMovies() {
  return placeholderMovies.map((movie) => ({
    ...movie,
    available: !isMovieRented(movie.id),
    ...getReviewState(movie.id),
  }));
}
