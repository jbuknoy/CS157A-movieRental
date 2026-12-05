import React from "react";
import { api } from "../api/client.js";
import { useAction, useResource } from "../hooks.js";
import { ErrorMessage, Field, formData } from "./Forms.jsx";

export default function Fees({ revision, onChange }) {
  const resource = useResource("fees/", revision);
  const action = useAction();
  return <section>
    <h2 className="text-lg font-semibold">Late fees</h2>
    <p className="mb-4 text-sm text-slate-500">Payments are recorded for this demo; no card or bank account is charged.</p>
    <ErrorMessage message={resource.error || action.error} />
    {resource.loading ? <p>Loading fees…</p> : resource.data && <>
      <p className="mb-5 font-semibold" role="status">Total outstanding: ${resource.data.total_owed}</p>
      <div className="space-y-3">{resource.data.fees.map((fee) => <article className="panel" key={fee.fee_id}>
        <h3 className="font-semibold">{fee.movie_title}</h3>
        <p className="mt-1 text-sm text-slate-600">{fee.days_late} days × ${fee.late_rate} = ${fee.amount_due} · Paid ${fee.amount_paid} · {fee.status}</p>
        {Number(fee.balance) > 0 && <form key={fee.balance} className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(event) => {
          const data = formData(event); action.run(async () => { await api(`fees/${fee.fee_id}/pay/`, "POST", data); onChange(); });
        }}><Field label={`Payment (balance $${fee.balance})`} name="amount" type="number" min="0.01" max={fee.balance} step="0.01" defaultValue={fee.balance} required /><button className="btn" disabled={action.busy}>Pay fee</button></form>}
      </article>)}</div>
      {!resource.data.fees.length && <p className="text-slate-500">No late fees.</p>}
    </>}
  </section>;
}
