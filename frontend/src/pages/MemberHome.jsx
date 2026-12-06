import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import Rentals from "../components/Rentals.jsx";
import Fees from "../components/Fees.jsx";

export default function MemberHome() {
  const [tab, setTab] = useState("Movies");
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((value) => value + 1);
  return <main className="mx-auto max-w-5xl px-6 py-8">
    <h1 className="mb-2 text-2xl font-semibold">Member home</h1>
    <p className="mb-6 text-sm text-slate-500">Rental duration is shown on each movie. Late returns cost $1 per overdue calendar day.</p>
    <div className="mb-6 flex gap-2" role="group" aria-label="Member sections">
      {["Movies", "My rentals", "Late fees"].map((name) => <button className={tab === name ? "tab-active" : "tab"} aria-pressed={tab === name} key={name} onClick={() => setTab(name)}>{name}</button>)}
    </div>
    {tab === "Movies" && <MovieList role="member" revision={revision} onChange={refresh} />}
    {tab === "My rentals" && <Rentals revision={revision} onChange={refresh} />}
    {tab === "Late fees" && <Fees revision={revision} onChange={refresh} />}
  </main>;
}
