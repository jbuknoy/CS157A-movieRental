import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import Rentals from "../components/Rentals.jsx";
import Fees from "../components/Fees.jsx";

export default function MemberHome() {
  const [tab, setTab] = useState("Movies");
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision((value) => value + 1);
  return <main className="mx-auto max-w-5xl px-6 py-8">
    <h1 className="mb-8 text-3xl tracking-tight sm:text-4xl">Film Library</h1>

    <div className="section-tabs" role="group" aria-label="Member sections">
      {["Movies", "My Rentals", "Late Fees"].map((name) => <button className={tab === name ? "tab-active" : "tab"} aria-pressed={tab === name} key={name} onClick={() => setTab(name)}>{name}</button>)}
    </div>
    {tab === "Movies" && <MovieList role="member" revision={revision} onChange={refresh} />}
    {tab === "My Rentals" && <Rentals revision={revision} onChange={refresh} />}
    {tab === "Late Fees" && <Fees revision={revision} onChange={refresh} />}
  </main>;
}
