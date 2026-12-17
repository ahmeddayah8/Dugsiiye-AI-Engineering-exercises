'use client';
import { useEffect, useState } from 'react';

const finished = ['completed', 'rejected', 'timeout', 'failed'];
const labels = { queued: 'Queued', pending_approval: 'Waiting for approval', fetching: 'Fetching data', transforming: 'Transforming data', saving: 'Saving data', completed: 'Completed', rejected: 'Rejected', timeout: 'Timed out', failed: 'Failed' };

async function request(input) {
  const response = await fetch('/api/workflow', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input), signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export default function Page() {
  const [run, setRun] = useState(null);
  const [action, setAction] = useState('Publish the weekly report');
  const [busy, setBusy] = useState(false);
  const [decision, setDecision] = useState(null);
  const [error, setError] = useState('');
  const id = run?.id;
  const done = finished.includes(run?.status);

  useEffect(() => {
    if (!id || done) return;
    let canceled = false;
    let timer;
    async function poll() {
      try {
        const response = await fetch('/api/workflow?id=' + id, { cache: 'no-store', signal: AbortSignal.timeout(5000) });
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (!canceled) setRun(data);
      } catch {
        if (!canceled) setError('Could not read the run status. Retrying…');
      }
      if (!canceled) timer = setTimeout(poll, 650);
    }
    void poll();
    return () => { canceled = true; clearTimeout(timer); };
  }, [id, done]);

  async function send(input) {
    setBusy(true);
    setError('');
    try {
      const result = await request(input);
      if (input.type !== 'decision') { setRun(result); setDecision(null); }
      else setDecision(input.approved);
    } catch (err) { setError(err.message || 'Request failed. Try again.'); }
    finally { setBusy(false); }
  }

  return <main>
    <h1>Workflow Lab</h1>
    <p>Send an event from the browser and follow the Inngest run.</p>
    <div className="workflows">
      <section>
        <h2>Approval workflow</h2>
        <form onSubmit={event => { event.preventDefault(); void send({ type: 'approval', action }); }}>
          <label htmlFor="action">Action to approve</label>
          <input id="action" value={action} onChange={event => setAction(event.target.value)} required maxLength={150} />
          <button disabled={busy}>Request approval</button>
        </form>
      </section>
      <section>
        <h2>Data processing</h2>
        <p>Fetch sample users, generate email addresses, and save the rows locally.</p>
        <button disabled={busy} onClick={() => void send({ type: 'processing' })}>Process sample data</button>
      </section>
    </div>
    {busy && <p role="status">Sending request…</p>}
    {error && <p role="alert">{error}</p>}
    {run && <section className="run">
      <h2>Current run</h2>
      <p role="status"><strong>{labels[run.status]}</strong></p>
      {run.action && <p>{run.action}</p>}
      {run.status === 'pending_approval' && <div className="actions">
        <button disabled={busy || decision === false} onClick={() => void send({ type: 'decision', id, approved: true })}>{decision === true ? 'Resend approval' : 'Approve'}</button>
        <button disabled={busy || decision === true} onClick={() => void send({ type: 'decision', id, approved: false })}>{decision === false ? 'Resend rejection' : 'Reject'}</button>
      </div>}
      {run.message && <p>{run.message}</p>}
      {run.rows && <><p>{run.saved} users saved</p><ul>{run.rows.map(row => <li key={row.email}>{row.name} · {row.email}</li>)}</ul></>}
      <small>Run ID {id}</small>
    </section>}
  </main>;
}
