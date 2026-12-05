import React, { useState } from "react";
import { api } from "../api/client.js";
import { useAction, useResource } from "../hooks.js";
import { AccountFields, ErrorMessage, formData } from "./Forms.jsx";

export default function Members() {
  const resource = useResource("staff/members/");
  const action = useAction();
  const [editing, setEditing] = useState(null);
  return <section>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Members</h2><button className="btn" onClick={() => setEditing({})}>Add member</button></div>
    <ErrorMessage message={resource.error || action.error} />
    {editing && <form key={editing.id || "new"} className="panel mb-5 grid gap-4 sm:grid-cols-2" onSubmit={(event) => {
      const data = formData(event);
      action.run(async () => { await api(`staff/members/${editing.id ? `${editing.id}/` : ""}`, editing.id ? "PUT" : "POST", data); setEditing(null); resource.reload(); });
    }}>
      <AccountFields account={editing} editing={Boolean(editing.id)} />
      <div className="flex gap-2"><button className="btn" disabled={action.busy}>Save member</button><button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}
    <p className="mb-4 text-sm text-slate-500">Removal disables login and keeps history. Active rentals and unpaid fees must be settled first.</p>
    {resource.loading ? <p>Loading members…</p> : <div className="space-y-3">{resource.data?.map((member) => <article className="panel flex flex-wrap items-center justify-between gap-3" key={member.id}>
      <div><h3 className="font-semibold">{member.first_name} {member.last_name}{!member.is_active && " (removed)"}</h3><p className="text-sm text-slate-600">{member.email} · Joined {member.join_date}</p></div>
      {member.is_active && <div className="flex gap-2"><button className="btn-secondary" onClick={() => setEditing(member)}>Edit</button><button className="btn-secondary" disabled={action.busy} onClick={() => {
        if (window.confirm(`Remove ${member.email}? Login will be disabled and history retained.`)) action.run(async () => { await api(`staff/members/${member.id}/`, "DELETE"); resource.reload(); });
      }}>Remove</button></div>}
    </article>)}</div>}
  </section>;
}
