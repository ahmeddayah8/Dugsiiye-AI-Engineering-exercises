'use client';
import { useState } from 'react';

export default function Page() {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(undefined);

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    setResult(undefined);
    setStatus('Queuing search…');
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(10000),
      });
      const { id, error } = await response.json();
      if (!response.ok) throw new Error(error);
      for (let attempt = 0; attempt < 120; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const poll = await fetch('/api/search?id=' + encodeURIComponent(id), {
          cache: 'no-store',
          signal: AbortSignal.timeout(10000),
        });
        if (!poll.ok) throw new Error('Could not read the run. Check Inngest Dev UI.');
        const run = await poll.json();
        if (run.status === 'failed') throw new Error(run.error || 'The run failed.');
        if (run.status === 'completed') {
          setResult(run.winner);
          return;
        }
        setStatus(run.status === 'running' ? 'Agents are checking listings…' : 'Queued in Inngest…');
      }
      throw new Error('The run is still pending. Check its status in the Inngest Dev UI.');
    } catch (cause) {
      setError(cause.message || 'Search failed.');
    } finally {
      setBusy(false);
      setStatus('');
    }
  }

  return <main>
    <h1>iPhone 18 Pro Max</h1>
    <p>Find the cheapest eligible listing in your market.</p>
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>Market<input name="market" defaultValue="United States" required maxLength={60} /></label>
        <label>Storage<select name="storage" defaultValue="256GB">
          {['256GB', '512GB', '1TB', '2TB'].map(size => <option key={size}>{size}</option>)}
        </select></label>
        <label>Currency<input name="currency" defaultValue="USD" required pattern="[A-Z]{3}" maxLength={3} /></label>
        <button>{busy ? 'Searching…' : 'Find cheapest listing'}</button>
      </fieldset>
    </form>
    {status && <p role="status">{status}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {result === null && <p role="status">No eligible listing was verified.</p>}
    {result && <section aria-label="Cheapest listing">
      <strong>{result.price.toFixed(2)} {result.currency}</strong>
      <a href={result.url} target="_blank" rel="noopener noreferrer">{new URL(result.url).hostname}</a>
    </section>}
  </main>;
}
