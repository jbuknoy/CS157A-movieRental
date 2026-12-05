import React, { useState } from "react";
import NavBar from "./components/NavBar.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import MemberHome from "./pages/MemberHome.jsx";
import StaffHome from "./pages/StaffHome.jsx";
import { logout } from "./api/auth.js";

// Layout: navigation bar on top, page below. Signed-out users see the login
// page; signed-in users see the Member or Staff pages for their role.
export default function App() {
  const [user, setUser] = useState(null);

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  let page;
  if (!user) {
    page = <LoginPage onLogin={setUser} />;
  } else if (user.role === "Staff") {
    page = <StaffHome />;
  } else {
    page = <MemberHome />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar user={user} onLogout={handleLogout} />
      {page}
    </div>
  );
}
