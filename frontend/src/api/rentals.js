import placeholderMovies from "../data/placeholderMovies.js";

// Placeholder rental storage for the signed-in member. It lives in memory, so
// a page refresh resets it. The real backend will store these in the Rentals
// table.
const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (n) => new Date(Date.now() + n * DAY).toISOString();

let nextRentalId = 4;
const rentals = [
  // Not returned and past due (still rented out).
  { rentalId: 1, movieId: 4, rentedAt: daysFromNow(-6), dueAt: daysFromNow(-4), returnedAt: null, amountDue: 2.99 },
  // Returned late.
  { rentalId: 2, movieId: 3, rentedAt: daysFromNow(-12), dueAt: daysFromNow(-10), returnedAt: daysFromNow(-7), amountDue: 2.99 },
  // Returned on time.
  { rentalId: 3, movieId: 2, rentedAt: daysFromNow(-20), dueAt: daysFromNow(-17), returnedAt: daysFromNow(-18), amountDue: 4.99 },
];

// A movie is rented out while it has a rental that has not been returned.
export function isMovieRented(movieId) {
  return rentals.some((r) => r.movieId === movieId && r.returnedAt === null);
}

// Returns the movie's current (unreturned) rental, or undefined if none.
export function getActiveRental(movieId) {
  const rental = rentals.find(
    (r) => r.movieId === movieId && r.returnedAt === null
  );
  return rental ? { ...rental } : undefined;
}

// Rents a movie for the signed-in member and returns the new rental.
//
// Right now this is a placeholder that fakes the result. When the backend is
// ready, replace the body with a real request, for example:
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
  if (isMovieRented(movieId)) {
    throw new Error("This movie is already rented out.");
  }

  const rentedAt = new Date();
  const dueAt = new Date(rentedAt);
  dueAt.setDate(dueAt.getDate() + movie.rentLengthDays);

  const rental = {
    rentalId: nextRentalId++,
    movieId,
    rentedAt: rentedAt.toISOString(),
    dueAt: dueAt.toISOString(),
    returnedAt: null,
    amountDue: movie.rentalPrice,
  };
  rentals.push(rental);
  return { ...rental };
}

// Returns the signed-in member's rentals, newest first, with the movie title.
//
// When the backend is ready, replace the body with a real request, for example:
//
//   const response = await fetch("/api/rentals/mine");
//   if (!response.ok) throw new Error("Could not load your rentals");
//   return response.json();
export async function getMyRentals() {
  return rentals
    .map((rental) => ({
      ...rental,
      movieTitle:
        placeholderMovies.find((m) => m.id === rental.movieId)?.title ??
        "Unknown movie",
    }))
    .sort((a, b) => new Date(b.rentedAt) - new Date(a.rentedAt));
}
