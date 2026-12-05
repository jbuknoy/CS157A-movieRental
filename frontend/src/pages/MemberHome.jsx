import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import Tabs from "../components/Tabs.jsx";
import MyRentals from "./MyRentals.jsx";

const TABS = ["Browse movies", "My rentals"];

// Member landing page. Members can browse, rent and review movies,
// and see their rentals with due dates and late fees.
export default function MemberHome() {
  const [tab, setTab] = useState(TABS[0]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">
        Member home
      </h1>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "Browse movies" ? <MovieList canRent canReview /> : <MyRentals />}
    </main>
  );
}
