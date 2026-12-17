import { randomUUID } from 'node:crypto';
import { inngest } from '../../../lib/workflows.js';
import { readRun, recordDecision, saveRun, validId } from '../../../lib/store.js';

const json = (data, status = 200) => Response.json(data, { status });
export async function GET(request) {
  const id = new URL(request.url).searchParams.get('id');
  const run = validId(id) && readRun(id);
  return run ? json(run) : json({ error: 'Run not found.' }, 404);
}

export async function POST(request) {
  const input = await request.json().catch(() => null);
  if (input?.type === 'decision') {
    const { id, approved } = input;
    if (!validId(id) || typeof approved !== 'boolean') return json({ error: 'Invalid decision.' }, 400);
    const run = readRun(id);
    if (run?.status !== 'pending_approval') return json({ error: 'This run is no longer waiting.' }, 409);
    const decision = recordDecision(id, approved);
    if (decision.approved !== approved) return json({ error: 'A different decision was already recorded.' }, 409);
    try {
      await inngest.send({ name: 'workflow/approval', data: { requestId: id, approved } });
      return json({ accepted: true }, 202);
    } catch { return json({ error: 'Decision could not be delivered. Retry the same choice.' }, 503); }
  }

  const { type, action } = input ?? {};
  if (!['approval', 'processing'].includes(type) ||
      (type === 'approval' && (typeof action !== 'string' || !action.trim() || action.length > 150))) {
    return json({ error: 'Choose a workflow and fill in the action when required.' }, 400);
  }
  const id = randomUUID();
  saveRun(id, { type, status: 'queued' });
  try {
    await inngest.send({ name: type === 'approval' ? 'workflow/start' : 'data/process', data: { requestId: id, action } });
    return json({ id, type, status: 'queued' }, 202);
  } catch {
    saveRun(id, { status: 'failed' });
    return json({ error: 'Could not send the event. Check that the Inngest Dev Server is running.' }, 503);
  }
}
