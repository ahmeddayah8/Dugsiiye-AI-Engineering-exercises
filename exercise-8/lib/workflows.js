import { Inngest } from 'inngest';
import { saveRun } from './store.js';
export const inngest = new Inngest({ id: 'frontend-workflow-exercise' });
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

export const approvalWorkflow = inngest.createFunction(
  { id: 'approval-workflow' },
  { event: 'workflow/start' },
  async ({ event, step }) => {
    const { requestId, action } = event.data;
    await step.run('process-request', () => saveRun(requestId, { status: 'pending_approval', action }));
    const decision = await step.waitForEvent('wait-for-approval', {
      event: 'workflow/approval', timeout: '1h', match: 'data.requestId',
    });
    return step.run('record-outcome', () => {
      const status = !decision ? 'timeout' : decision.data.approved ? 'completed' : 'rejected';
      const result = { status, action, message: status === 'completed' ? 'Approved action simulated.' : status === 'rejected' ? 'Action rejected.' : 'No decision within one hour.' };
      saveRun(requestId, result);
      return result;
    });
  },
);

export const dataProcessor = inngest.createFunction(
  { id: 'data-processor' },
  { event: 'data/process' },
  async ({ event, step }) => {
    const { requestId } = event.data;
    const names = await step.run('fetch-data', async () => {
      saveRun(requestId, { status: 'fetching' });
      await delay(700);
      return ['Alice', 'Bob', 'Charlie'];
    });
    const rows = await step.run('transform-data', async () => {
      saveRun(requestId, { status: 'transforming' });
      await delay(700);
      return names.map(name => ({ name, email: name.toLowerCase() + '@example.com' }));
    });
    return step.run('save-data', async () => {
      saveRun(requestId, { status: 'saving' });
      await delay(500);
      const result = { status: 'completed', rows, saved: rows.length };
      saveRun(requestId, result);
      return result;
    });
  },
);
