import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import Rentals from "../components/Rentals.jsx";
import Members from "../components/Members.jsx";
import StaffDirectory from "../components/StaffDirectory.jsx";
import MovieEditor from "../components/MovieEditor.jsx";
import Inventory from "../components/Inventory.jsx";

export default function StaffHome() {
  const [tab, setTab] = useState("Inventory");
  const [revision, setRevision] = useState(0);
  const [adding, setAdding] = useState(false);
  const refresh = () => setRevision((value) => value + 1);
  return <main className="mx-auto max-w-5xl px-6 py-8">
    <h1 className="mb-8 text-3xl tracking-tight sm:text-4xl">Staff Workspace</h1>
    <div className="section-tabs" role="group" aria-label="Staff sections">
      {["Inventory", "Rentals", "Members", "Staff"].map((name) => <button className={tab === name ? "tab-active" : "tab"} aria-pressed={tab === name} key={name} onClick={() => setTab(name)}>{name}</button>)}
    </div>
    {tab === "Inventory" && <>
      <Inventory revision={revision} />
      <button className="btn-secondary mb-4" onClick={() => setAdding(!adding)}>{adding ? "Cancel New Movie" : "Add Movie"}</button>
      {adding && <MovieEditor onSaved={() => { setAdding(false); refresh(); }} />}
      <MovieList role="staff" revision={revision} onChange={refresh} />
    </>}
    {tab === "Rentals" && <Rentals staff revision={revision} />}
    {tab === "Members" && <Members />}
    {tab === "Staff" && <StaffDirectory />}
  </main>;
}
