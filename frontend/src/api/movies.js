import { api } from "./client.js";

export function toMovie(movie) {
  return { ...movie, id: movie.movie_id, title: movie.movie_title, leadActor: movie.lead_actor,
    releaseYear: movie.release_year, averageRating: movie.average_rating };
}

export async function getMovies() {
  return (await api("movies/")).map(toMovie);
}
