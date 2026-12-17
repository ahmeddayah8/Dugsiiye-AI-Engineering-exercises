import { Inngest } from 'inngest';
import { createNetwork, createState, openai } from '@inngest/agent-kit';
import { searchAgent } from './agents/search.js';
import { readAgent } from './agents/read.js';
import { analysisAgent } from './agents/analysis.js';
import { saveRun } from './store.js';

export const inngest = new Inngest({ id: 'iphone-agent-lab' });

export function createPriceNetwork(model) {
  return createNetwork({
    name: 'iPhone Price Finder',
    agents: [searchAgent, readAgent, analysisAgent],
    defaultModel: model,
    maxIter: 3,
    router: ({ callCount, network }) => {
      const { urls, pages } = network.state.data;
      if (callCount === 0) return searchAgent;
      if (callCount === 1 && urls?.length) return readAgent;
      if (callCount === 2 && pages?.length) return analysisAgent;
    },
  });
}

export const findPrice = inngest.createFunction(
  { id: 'find-iphone-price', retries: 0,
    onFailure: ({ event }) => {
      saveRun(event.data.event.data.id, { status: 'failed', error: 'Agent run failed. Check your API keys, model and Inngest logs.' });
    },
  },
  { event: 'iphone/search.requested' },
  async ({ event, step }) => {
    const { id, criteria } = event.data;
    await step.run('mark-running', () => { saveRun(id, { status: 'running' }); });
    const model = openai({
      apiKey: process.env.OPENROUTER_API_KEY,
      baseUrl: 'https://openrouter.ai/api/v1',
      model: process.env.OPENROUTER_MODEL,
    });
    const result = await createPriceNetwork(model).run('Find the cheapest eligible seller listing.', {
      state: createState({ criteria }),
    });
    const { urls, pages, winner } = result.state.data;
    if (!urls || (urls.length && !pages) || (pages?.length && winner === undefined)) {
      throw new Error('An agent did not complete its assigned tool.');
    }
    return step.run('save-result', () => {
      const output = { status: 'completed', winner: winner ?? null };
      saveRun(id, output);
      return output;
    });
  },
);
