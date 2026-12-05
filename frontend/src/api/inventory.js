import { getMovies } from "./movies.js";
import { getActiveRental } from "./rentals.js";

// Returns every movie with its current availability and, if it is rented out,
// the date it is due back. Used by the Staff inventory page.
//
// When the backend is ready, replace the body with a real request, for example:
//
//   const response = await fetch("/api/staff/inventory");
//   if (!response.ok) throw new Error("Could not load the inventory");
//   return response.json();
export async function getInventory() {
  const movies = await getMovies();
  return movies
    .map((movie) => {
      const rental = getActiveRental(movie.id);
      return {
        movieId: movie.id,
        title: movie.title,
        available: !rental,
        dueAt: rental ? rental.dueAt : null,
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
}
