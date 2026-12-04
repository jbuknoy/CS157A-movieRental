import placeholderMovies from "../data/placeholderMovies.js";

let nextRentalId = 1;

// Rents a movie for the signed-in member and returns the new rental.
//
// Only uses fake data for now.
//
//   const response = await fetch("/api/rentals", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ movieId }),
//   });
//   if (!response.ok) throw new Error("Could not rent this movie");
//   return response.json();
export async function rentMovie(movieId) {
  const movie = placeholderMovies.find((m) => m.id === movieId);
  if (!movie) {
    throw new Error("Movie not found");
  }

  const rentedAt = new Date();
  const dueAt = new Date(rentedAt);
  dueAt.setDate(dueAt.getDate() + movie.rentLengthDays);

  return {
    rentalId: nextRentalId++,
    movieId,
    rentedAt: rentedAt.toISOString(),
    dueAt: dueAt.toISOString(),
    amountDue: movie.rentalPrice,
  };
}