import React, { useEffect, useState } from "react";
import { getMyRentals } from "../api/rentals.js";
import { calculateLateFee, getRentalStatus } from "../utils/lateFee.js";

const STATUS_STYLES = {
  Active: "bg-blue-100 text-blue-800",
  Overdue: "bg-red-100 text-red-800",
  Returned: "bg-green-100 text-green-800",
  "Returned late": "bg-amber-100 text-amber-800",
};

const formatDate = (iso) => new Date(iso).toLocaleDateString();
const formatMoney = (amount) => `$${amount.toFixed(2)}`;

// Lists the signed-in member's rentals with due dates, status and late fees.
export default function MyRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getMyRentals()
      .then((data) => {
        if (!cancelled) {
          setRentals(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Could not load your rentals");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading your rentals...</p>;
  }

  if (error) {
    return <p className="py-8 text-center text-sm text-red-600">{error}</p>;
  }

  if (rentals.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500">
        You have not rented any movies yet.
      </p>
    );
  }

  const rows = rentals.map((rental) => ({
    ...rental,
    status: getRentalStatus(rental),
    lateFee: calculateLateFee(rental.dueAt, rental.returnedAt),
  }));
  const totalLateFees = rows.reduce((sum, row) => sum + row.lateFee, 0);

  return (
    <div>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Movie</th>
              <th className="px-4 py-3 font-medium">Rented</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="px-4 py-3 font-medium">Returned</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Late fee</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.rentalId}>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {row.movieTitle}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {formatDate(row.rentedAt)}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {formatDate(row.dueAt)}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {row.returnedAt ? formatDate(row.returnedAt) : "Not yet"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[row.status]}`}
                  >
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right text-slate-900">
                  {row.lateFee > 0 ? formatMoney(row.lateFee) : "None"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-right text-sm text-slate-700">
        Total late fees:{" "}
        <span className="font-semibold">{formatMoney(totalLateFees)}</span>
      </p>
    </div>
  );
}
