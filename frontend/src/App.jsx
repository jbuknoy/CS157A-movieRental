import React, { useEffect, useState } from "react";
import NavBar from "./components/NavBar.jsx";
import MemberHome from "./pages/MemberHome.jsx";
import StaffHome from "./pages/StaffHome.jsx";
import Auth from "./pages/Auth.jsx";
import { api } from "./api/client.js";
import { ErrorMessage } from "./components/Forms.jsx";
import { useAction } from "./hooks.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const action = useAction();
  const loadSession = () => action.run(async () => {
    setUser((await api("auth/session/")).user);
    setReady(true);
  });
  useEffect(() => { loadSession(); }, []);

  return <div className="min-h-screen bg-slate-50">
    <NavBar user={user} busy={action.busy} onLogout={() => action.run(async () => {
      await api("auth/logout/", "POST", {}); setUser(null);
    })} />
    <div className="mx-auto max-w-5xl px-6"><ErrorMessage message={action.error} /></div>
    {!ready ? <main className="mx-auto max-w-5xl p-6">
      {action.error ? <button className="btn" onClick={loadSession} disabled={action.busy}>Retry connection</button> : "Connecting…"}
    </main> : !user ? <Auth onLogin={setUser} /> : user.role === "staff" ? <StaffHome key={user.id} /> : <MemberHome key={user.id} />}
  </div>;
}
