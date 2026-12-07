import React, { useState } from "react";
import RatingBadge from "./RatingBadge.jsx";
import MovieEditor from "./MovieEditor.jsx";
import { api } from "../api/client.js";
import { useAction, useResource } from "../hooks.js";
import { ErrorMessage, Field, formData } from "./Forms.jsx";

// Full details for one movie, with a button to return to the list.
export default function MovieDetail({ movie, onBack, role, onChange }) {
  const reviews = useResource(`movies/${movie.id}/reviews/`);
  const action = useAction();
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState(false);
  const mine = reviews.data?.find((review) => review.is_mine);
  const update = async (method, data) => {
    await api(`movies/${movie.id}/reviews/`, method, data);
    reviews.reload(); onChange(); setMessage(method === "DELETE" ? "Rating removed." : "Rating saved.");
  };
  return (
    <div className="panel">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        &larr; Back To Movies
      </button>

      <div className="flex items-start justify-between gap-4">
        <h2 className="text-2xl font-semibold text-slate-900">
          {movie.title}
        </h2>
        <span className="text-slate-500">{movie.releaseYear}</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <RatingBadge rating={movie.averageRating} />
        {movie.review_count > 0 && <span className="text-sm text-slate-500">{movie.review_count} {movie.review_count === 1 ? "review" : "reviews"}</span>}
      </div>

      <p className="mt-4 text-slate-700">{movie.description}</p>

      <dl className="mt-6 space-y-2">
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Director</dt>
          <dd className="text-slate-900">{movie.director}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Starring</dt>
          <dd className="text-slate-900">{movie.leadActor}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="w-24 text-slate-500">Released</dt>
          <dd className="text-slate-900">{movie.releaseYear}</dd>
        </div>
      </dl>
      <p className="mt-4 font-medium">${movie.rental_price} for {movie.rental_days} days · {movie.copies_available} copies available</p>
      <ErrorMessage message={action.error} />
      {message && <p role="status" className="my-3 text-sm text-green-700">{message}</p>}
      {role === "member" && <div className="mt-6 space-y-5">
        <p className="text-sm text-slate-500">Late returns: $1 per day.</p>
        <button className="btn" disabled={action.busy || movie.copies_available < 1} onClick={() => action.run(async () => {
          const rental = await api("rentals/", "POST", { movie_id: movie.id });
          setMessage(`Rented. Return by ${rental.due_date}.`); onChange();
        })}>Rent Movie</button>
        <form key={`${mine?.rating || "new"}:${mine?.review_text || ""}`} className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          const data = formData(event); action.run(() => update("PUT", data));
        }}>
          <Field label="Your Rating (1.0–10.0)" name="rating" type="number" min="1" max="10" step="0.1" defaultValue={mine?.rating || ""} required />
          <label className="block w-full text-sm">Comment (optional)<textarea name="review_text" className="input mt-1" maxLength={2000} rows={3} defaultValue={mine?.review_text || ""} /></label>
          <button className="btn-secondary" disabled={action.busy}>Save Rating</button>
          {mine && <button type="button" className="btn-secondary" disabled={action.busy} onClick={() => action.run(() => update("DELETE"))}>Remove Rating</button>}
        </form>
      </div>}
      {role === "staff" && <div className="mt-6 space-y-3">
        <div className="flex gap-2"><button className="btn-secondary" onClick={() => setEditing(!editing)}>{editing ? "Cancel Edit" : "Edit Movie"}</button>
          <button className="btn-secondary" disabled={action.busy} onClick={() => {
            if (window.confirm("Delete this movie? Movies with rental history cannot be deleted.")) action.run(async () => {
              await api(`movies/${movie.id}/`, "DELETE"); onChange(); onBack();
            });
          }}>Delete Movie</button></div>
        {editing && <MovieEditor movie={movie} onSaved={() => { setEditing(false); onChange(); }} />}
      </div>}
      <section className="mt-8 border-t pt-5">
        <h3 className="mb-3 text-lg font-semibold">Member Ratings</h3>
        <ErrorMessage message={reviews.error} />
        {reviews.loading ? <p>Loading ratings…</p> : reviews.data?.length ? <ul className="space-y-2">
          {reviews.data.map((review) => <li key={review.review_id} className="flex flex-wrap items-center gap-3 text-sm"><RatingBadge rating={review.rating} /><span>{review.author}{review.is_mine ? " (you)" : ""}</span><span className="text-slate-500">{review.review_date}</span>{review.review_text && <p className="w-full whitespace-pre-wrap text-slate-700">{review.review_text}</p>}</li>)}
        </ul> : !reviews.error && <p className="text-sm text-slate-500">No ratings yet.</p>}
      </section>
    </div>
  );
}
