'use client';

import { useState, type FormEvent } from 'react';
import type { Review } from '../lib/review';
import { sampleCv, sampleJob, sampleReview } from '../lib/sample';

export default function Home() {
  const [cv, setCv] = useState('');
  const [job, setJob] = useState('');
  const [review, setReview] = useState<Review>();
  const [sample, setSample] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setFeedback(undefined);
    setReview(undefined);
    setSample(false);
    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cv, job }),
        signal: AbortSignal.timeout(45000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not complete the review.');
      setReview(data.review);
      if (data.warning) setFeedback({ text: data.warning, error: false });
    } catch (error) {
      const text = error instanceof Error && error.name === 'TimeoutError'
        ? 'The review timed out. Please try again.'
        : error instanceof Error ? error.message : 'Could not complete the review.';
      setFeedback({ text, error: true });
    } finally {
      setLoading(false);
    }
  }

  function showSample() {
    setCv(sampleCv);
    setJob(sampleJob);
    setReview(sampleReview);
    setSample(true);
    setFeedback(undefined);
  }

  return (
    <main>
      <header className="top"><span className="mark" aria-hidden="true">↗</span> Role Fit</header>
      <section className="intro">
        <h1>How well does your CV<br className="desktop" /> fit the role?</h1>
        <p>Compare your experience with a job posting and see what to strengthen before you apply.</p>
      </section>
      <form onSubmit={submit}>
        <div className="inputs">
          <label htmlFor="cv">Your CV
            <textarea id="cv" value={cv} onChange={event => setCv(event.target.value)}
              required minLength={50} maxLength={16000} disabled={loading}
              placeholder="Paste your experience, skills and projects…" />
          </label>
          <label htmlFor="job">Job description
            <textarea id="job" value={job} onChange={event => setJob(event.target.value)}
              required minLength={50} maxLength={16000} disabled={loading}
              placeholder="Paste the role requirements and preferred skills…" />
          </label>
        </div>
        <p className="privacy">Remove contact details before submitting. Only the score and requirement count are saved.</p>
        <div className="actions">
          <button type="submit" disabled={loading}>{loading ? 'Reviewing…' : 'Review my CV'}</button>
          <button type="button" className="secondary" onClick={showSample} disabled={loading}>Try an example</button>
        </div>
      </form>
      {loading && <p role="status">Comparing your CV with the job requirements…</p>}
      {feedback && <p role={feedback.error ? 'alert' : 'status'} className="feedback">{feedback.text}</p>}
      {review && (
        <section className="results" aria-labelledby="results-title">
          <div className="result-head">
            <div><h2 id="results-title">{sample ? 'Example review' : 'Your review'}</h2><p>{review.summary}</p></div>
            <div className="score"><strong>{review.score}<span>/100</span></strong><small>Evidence match</small></div>
          </div>
          <h3>Requirements and evidence</h3>
          <ul className="requirements">
            {review.requirements.map((item, index) => (
              <li key={index}>
                <div className="requirement-head">
                  <strong>{item.requirement}</strong>
                  <span className="status" data-status={item.status}>{item.status}</span>
                </div>
                <p>{item.priority === 'required' ? 'Required' : 'Preferred'} · {item.evidence}</p>
              </li>
            ))}
          </ul>
          <h3>Before you apply</h3>
          <ol className="improvements">{review.improvements.map((tip, index) => <li key={index}>{tip}</li>)}</ol>
          <p className="privacy">Required items count twice; partial evidence receives half credit. Use the result as a checklist before applying.</p>
        </section>
      )}
    </main>
  );
}
