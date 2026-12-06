import React from "react";
import { api } from "../api/client.js";
import { useAction } from "../hooks.js";
import { ErrorMessage, Field, formData } from "./Forms.jsx";

export default function MovieEditor({ movie = {}, onSaved }) {
  const action = useAction();
  return <form className="panel mb-6 grid gap-4 sm:grid-cols-2" onSubmit={(event) => {
    const data = formData(event);
    action.run(async () => { await api(`movies/${movie.id ? `${movie.id}/` : ""}`, movie.id ? "PUT" : "POST", data); onSaved(); });
  }}>
    <Field label="Title" name="movie_title" defaultValue={movie.movie_title} required maxLength={255} />
    <Field label="Director" name="director" defaultValue={movie.director} required maxLength={255} />
    <Field label="Lead actor / actress" name="lead_actor" defaultValue={movie.lead_actor} required maxLength={255} />
    <Field label="Release year" name="release_year" type="number" min="1888" max="2100" defaultValue={movie.release_year} required />
    <Field label="Rental duration (days)" name="rental_days" type="number" min="1" max="365" defaultValue={movie.rental_days ?? 7} required />
    <Field label="Rental price ($)" name="rental_price" type="number" min="0" max="999999.99" step="0.01" defaultValue={movie.rental_price} required />
    <Field label="Copies available (excluding rented copies)" name="copies_available" type="number" min="0" defaultValue={movie.copies_available ?? 1} required />
    <label className="block text-sm font-medium sm:col-span-2">Description<textarea className="input mt-1" name="description" defaultValue={movie.description} required rows={3} /></label>
    <div className="sm:col-span-2"><ErrorMessage message={action.error} /><button className="btn" disabled={action.busy}>Save movie</button></div>
  </form>;
}
