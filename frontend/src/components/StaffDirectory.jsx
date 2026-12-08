import React from "react";
import { useResource } from "../hooks.js";
import { ErrorMessage } from "./Forms.jsx";

export default function StaffDirectory() {
  const resource = useResource("staff/accounts/");
  return <section><h2 className="mb-4 text-lg font-semibold">Staff Directory</h2><ErrorMessage message={resource.error} />
    {resource.loading ? <p>Loading staff…</p> : <ul className="space-y-3">{resource.data?.map((staff) => <li className="panel" key={staff.id}><p className="font-semibold">{staff.first_name} {staff.last_name}</p><p className="text-sm text-slate-600">{staff.email}</p></li>)}</ul>}
  </section>;
}
