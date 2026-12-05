import placeholderMovies from "../data/placeholderMovies.js";
import { validateReview } from "../utils/validateReview.js";

let nextReviewId = 1;
const stats = new Map(); // movieId -> { sum, count }
const reviewedMovieIds = new Set(); // a member may review a movie only once

// Returns the updated rating info for a movie the member has reviewed, or an
// empty object if they have not reviewed it yet.
export function getReviewState(movieId) {
  if (!reviewedMovieIds.has(movieId)) return {};
  const { sum, count } = stats.get(movieId);
  return {
    averageRating: Math.round((sum / count) * 10) / 10,
    reviewCount: count,
    reviewed: true,
  };
}

// Submits a review for the signed-in member and returns the saved review plus
// the movie's updated average rating and review count.
//
// Right now this is a placeholder that fakes the result. When the backend is
// ready, replace the body with a real request, for example:
//
//   const response = await fetch(`/api/movies/${movieId}/reviews`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ rating, reviewText }),
//   });
//   if (!response.ok) throw new Error("Could not submit your review");
//   return response.json();
//
// The backend should calculate the average from the stored reviews.
export async function submitReview(movieId, { rating, reviewText }) {
  const movie = placeholderMovies.find((m) => m.id === movieId);
  if (!movie) {
    throw new Error("Movie not found");
  }
  if (reviewedMovieIds.has(movieId)) {
    throw new Error("You have already reviewed this movie.");
  }

  const { errors } = validateReview(rating, reviewText);
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0]);
  }

  if (!stats.has(movieId)) {
    stats.set(movieId, {
      sum: (movie.averageRating ?? 0) * movie.reviewCount,
      count: movie.reviewCount,
    });
  }
  const current = stats.get(movieId);
  current.sum += rating;
  current.count += 1;
  reviewedMovieIds.add(movieId);

  return {
    review: {
      reviewId: nextReviewId++,
      movieId,
      rating,
      reviewText,
      createdAt: new Date().toISOString(),
    },
    averageRating: Math.round((current.sum / current.count) * 10) / 10,
    reviewCount: current.count,
  };
}
