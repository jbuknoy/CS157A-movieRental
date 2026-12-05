import React, { useState } from "react";
import MovieList from "../components/MovieList.jsx";
import Tabs from "../components/Tabs.jsx";
import StaffInventory from "./StaffInventory.jsx";
import AddMember from "./AddMember.jsx";

const TABS = ["Movie catalog", "Inventory", "Add member"];

// Staff landing page. Staff can browse the catalog, see which movies are
// available or rented out, and create member accounts.
export default function StaffHome() {
  const [tab, setTab] = useState(TABS[0]);

  return (
    <main className="mx-auto max-w-5xl px-6 py-8">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">
        Staff home
      </h1>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />

      {tab === "Movie catalog" && <MovieList />}
      {tab === "Inventory" && <StaffInventory />}
      {tab === "Add member" && <AddMember />}
    </main>
  );
}
