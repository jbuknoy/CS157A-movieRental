import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import MyRentals from "./MyRentals.jsx";

const TABS = ["Browse movies", "My rentals"];

// Member landing page. Members can browse, rent and review movies,
// and see their rentals with due dates and late fees.
export default function MemberHome() {
  const [tab, setTab] = useState("Browse movies");

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">
        Member home
      </h1>

      <div className="mb-6 flex gap-2 border-b border-slate-200">
        {TABS.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setTab(name)}
            aria-pressed={tab === name}
            className={
              "-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors " +
              (tab === name
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-800")
            }
          >
            {name}
          </button>
        ))}
      </div>

      {tab === "Browse movies" ? <MovieList canRent canReview /> : <MyRentals />}
    </main>
  );
}
