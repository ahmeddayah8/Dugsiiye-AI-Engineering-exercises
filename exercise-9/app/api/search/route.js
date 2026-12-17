import { randomUUID } from 'node:crypto';
import { inngest } from '../../../lib/inngest.js';
import { readRun, saveRun, validId } from '../../../lib/store.js';

export function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  const run = validId(id) && readRun(id);
  return run ? Response.json(run) : Response.json({ error: 'Run not found.' }, { status: 404 });
}

export async function POST(request) {
  const criteria = await request.json().catch(() => null);
  if (![criteria?.market, criteria?.storage, criteria?.currency].every(value => typeof value === 'string') ||
    !criteria.market.trim() || criteria.market.length > 60 ||
    !/^\d{1,4}(GB|TB)$/.test(criteria.storage) || !/^[A-Z]{3}$/.test(criteria.currency)) {
    return Response.json({ error: 'Enter a market, storage like 256GB, and currency like USD.' }, { status: 400 });
  }

  if (['OPENROUTER_API_KEY', 'OPENROUTER_MODEL', 'TAVILY_API_KEY'].some(name => !process.env[name])) {
    return Response.json({ error: 'Complete .env.local and restart Next.js.' }, { status: 503 });
  }

  const id = randomUUID();
  saveRun(id, { status: 'queued' });
  try {
    const { market, storage, currency } = criteria;
    await inngest.send({ name: 'iphone/search.requested', data: { id, criteria: { market: market.trim(), storage, currency } } });
    return Response.json({ id }, { status: 202 });
  } catch {
    saveRun(id, { status: 'failed' });
    return Response.json({ error: 'Could not queue the run. Check the Inngest Dev Server.' }, { status: 503 });
  }
}
