import placeholderMovies from "../data/placeholderMovies.js";

// All movie-related backend calls happen here. 
//
// For now placeholder data is returned, once backend is implemented replace body of getMovies
// with an actual request, for example:
//
//   const response = await fetch("/api/movies");
//   if (!response.ok) throw new Error("Could not load movies");
//   return response.json();
//
// If the API uses database-style names (movie_title, lead_actor, ...), map
// them to the names the components use (title, leadActor, ...) here.
// Alter variable names to match the database fields as need. 
export async function getMovies() {
  return placeholderMovies.map((movie) => ({ ...movie }));
}