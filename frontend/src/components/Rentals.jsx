import React, { useState } from "react";
import { api } from "../api/client.js";
import { useAction, useResource } from "../hooks.js";
import { ErrorMessage } from "./Forms.jsx";

export default function Rentals({ staff = false, revision, onChange }) {
  const resource = useResource(staff ? "staff/rentals/" : "rentals/", revision);
  const action = useAction();
  const [filter, setFilter] = useState("all");
  const items = resource.data?.filter((rental) => filter === "all" || (filter === "active" ? !rental.return_date : !rental.return_date && rental.days_late > 0));
  return <section>
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-semibold">{staff ? "Member rentals" : "My rentals"}</h2>
      <select className="input max-w-48" aria-label="Filter rentals" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All rentals</option><option value="active">Active rentals</option><option value="overdue">Overdue rentals</option></select></div>
    <ErrorMessage message={resource.error || action.error} />
    {resource.loading ? <p>Loading rentals…</p> : <div className="space-y-3">
      {items?.map((rental) => <article className="panel flex flex-wrap items-center justify-between gap-4" key={rental.rental_id}>
        <div><h3 className="font-semibold">{rental.movie_title}</h3>
          {staff && <p className="text-sm text-slate-600">{rental.member_email}</p>}
          <p className="mt-1 text-sm text-slate-600">Rented {rental.rent_date} · Due {rental.due_date} · ${rental.rental_charge}</p>
          <p className={`mt-1 inline-block rounded px-2 py-1 text-sm ${rental.return_date ? rental.days_late ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800" : rental.days_late ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`}>{rental.return_date ? `Returned ${rental.return_date}${rental.days_late ? " (late)" : ""}` : rental.days_late ? `${rental.days_late} days overdue` : "Active"}</p>
        </div>
        {!staff && !rental.return_date && <button className="btn" disabled={action.busy} onClick={() => action.run(async () => {
          await api(`rentals/${rental.rental_id}/return/`, "POST", {}); onChange();
        })}>Return movie</button>}
      </article>)}
      {!items?.length && !resource.error && <p className="text-slate-500">No rentals match this filter.</p>}
    </div>}
  </section>;
}
