// Late fee rules (placeholder until the backend calculates and stores fees).
//
// Overdue days = calendar days after the due date and up to the return date.
// For a rental that has not been returned, today's date is used instead.
// Any part of a day past the due date counts once the calendar date changes,
// so returning the day after the due date is 1 day late.
// Fee = overdue days * LATE_FEE_PER_DAY.
export const LATE_FEE_PER_DAY = 1.0;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getOverdueDays(dueAt, returnedAt, now = new Date()) {
  const end = returnedAt ? new Date(returnedAt) : now;
  const days = Math.round(
    (startOfDay(end) - startOfDay(new Date(dueAt))) / MS_PER_DAY
  );
  return Math.max(0, days);
}

export function calculateLateFee(dueAt, returnedAt, now = new Date()) {
  return getOverdueDays(dueAt, returnedAt, now) * LATE_FEE_PER_DAY;
}

// One of: "Active", "Overdue", "Returned", "Returned late".
export function getRentalStatus(rental, now = new Date()) {
  const late = getOverdueDays(rental.dueAt, rental.returnedAt, now) > 0;
  if (rental.returnedAt) {
    return late ? "Returned late" : "Returned";
  }
  return late ? "Overdue" : "Active";
}
