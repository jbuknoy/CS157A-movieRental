// Validates review form input (both values arrive as strings from the form).
// Returns { errors, value }. value is null when there are errors.
export const MIN_RATING = 1.0;
export const MAX_RATING = 10.0;
export const MAX_REVIEW_LENGTH = 1000;

export function validateReview(ratingInput, textInput) {
  const errors = {};
  const raw = String(ratingInput ?? "").trim();
  const rating = Number(raw);

  if (raw === "" || Number.isNaN(rating)) {
    errors.rating = "Enter a rating from 1.0 to 10.0.";
  } else if (rating < MIN_RATING || rating > MAX_RATING) {
    errors.rating = "Rating must be between 1.0 and 10.0.";
  } else if (Math.abs(rating * 10 - Math.round(rating * 10)) > 1e-9) {
    errors.rating = "Use at most one decimal place (for example 7.5).";
  }

  const reviewText = String(textInput ?? "").trim();
  if (reviewText.length > MAX_REVIEW_LENGTH) {
    errors.reviewText = `Review must be ${MAX_REVIEW_LENGTH} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) {
    return { errors, value: null };
  }
  return { errors, value: { rating, reviewText } };
}
