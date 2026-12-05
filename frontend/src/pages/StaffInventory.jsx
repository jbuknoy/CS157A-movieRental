import React, { useEffect, useState } from "react";
import { getInventory } from "../api/inventory.js";
import { getOverdueDays } from "../utils/lateFee.js";

const FILTERS = ["All", "Available", "Rented out"];

// Staff view of which movies are available and which are rented out.
export default function StaffInventory() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;

    getInventory()
      .then((data) => {
        if (!cancelled) {
          setItems(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Could not load the inventory");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="py-8 text-center text-sm text-slate-500">Loading inventory...</p>;
  }

  if (error) {
    return <p className="py-8 text-center text-sm text-red-600">{error}</p>;
  }

  const availableCount = items.filter((i) => i.available).length;
  const rentedCount = items.length - availableCount;

  const visible = items.filter((item) => {
    if (filter === "Available") return item.available;
    if (filter === "Rented out") return !item.available;
    return true;
  });

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          {availableCount} available &middot; {rentedCount} rented out
        </p>
        <div className="flex gap-2">
          {FILTERS.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setFilter(name)}
              aria-pressed={filter === name}
              className={
                "rounded px-3 py-1.5 text-sm font-medium transition-colors " +
                (filter === name
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-300 hover:bg-slate-100")
              }
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Movie</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Due back</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((item) => {
              const overdueDays = item.dueAt
                ? getOverdueDays(item.dueAt, null)
                : 0;
              return (
                <tr key={item.movieId}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {item.title}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "rounded px-2 py-0.5 text-xs font-medium " +
                        (item.available
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-200 text-slate-700")
                      }
                    >
                      {item.available ? "Available" : "Rented out"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {item.dueAt ? (
                      <>
                        {new Date(item.dueAt).toLocaleDateString()}
                        {overdueDays > 0 && (
                          <span className="ml-2 text-xs font-medium text-red-600">
                            Overdue by {overdueDays}{" "}
                            {overdueDays === 1 ? "day" : "days"}
                          </span>
                        )}
                      </>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={3} className="px-4 py-6 text-center text-slate-500">
                  No movies in this list.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
