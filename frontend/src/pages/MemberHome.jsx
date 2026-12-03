import React from "react";
import MovieList from "../components/MovieList.jsx";

// Member landing page. Buttons and text boxes are still to be added.
export default function MemberHome() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-1 text-2xl font-semibold text-slate-900">
        Member home
      </h1>
      <p className="mb-6 text-sm text-slate-500">Available movies</p>
      <MovieList />
    </main>
  );
}
