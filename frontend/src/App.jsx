import React, { useState } from "react";
import NavBar from "./components/NavBar.jsx";
import MemberHome from "./pages/MemberHome.jsx";
import StaffHome from "./pages/StaffHome.jsx";

// Simple layout: navigation bar on top, movie list below.
export default function App() {
  const [role, setRole] = useState("Member");

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar role={role} onRoleChange={setRole} />
      {role === "Member" ? <MemberHome /> : <StaffHome />}
    </div>
  );
}
