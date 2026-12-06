import React, { useState } from "react";
import { useResource } from "../hooks.js";
import { ErrorMessage } from "./Forms.jsx";

export default function Inventory({ revision }) {
  const movies = useResource("movies/", revision);
  const rentals = useResource("staff/rentals/?active=true", revision);
  const [filter, setFilter] = useState("all");
  return <section className="mb-6">
    <h2 className="mb-3 text-lg font-semibold">Availability and due dates</h2>
    <select className="input mb-3 max-w-48" aria-label="Inventory filter" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All movies</option><option value="available">Available</option><option value="rented">Copies rented</option></select>
    <ErrorMessage message={movies.error || rentals.error} />
    {movies.loading || rentals.loading ? <p>Loading inventory…</p> : <div className="overflow-x-auto rounded border bg-white"><table className="w-full text-left text-sm">
      <thead className="bg-slate-100"><tr>{["Movie", "Available copies", "Rented copies", "Due back"].map((label) => <th className="p-3" key={label}>{label}</th>)}</tr></thead>
      <tbody>{movies.data?.map((movie) => {
        const active = rentals.data?.filter((rental) => rental.movie_id === movie.movie_id) || [];
        if (filter === "available" && !movie.copies_available || filter === "rented" && !active.length) return null;
        return <tr className="border-t" key={movie.movie_id}><td className="p-3">{movie.movie_title}</td><td className="p-3">{movie.copies_available}</td><td className="p-3">{active.length}</td><td className="p-3">{active.length ? active.sort((a,b) => a.due_date.localeCompare(b.due_date)).map((rental) => <div key={rental.rental_id} className={rental.days_late ? "text-red-700" : ""}>{rental.due_date}{rental.days_late > 0 && ` (${rental.days_late} days overdue)`}</div>) : "—"}</td></tr>;
      })}</tbody>
    </table></div>}
  </section>;
}
