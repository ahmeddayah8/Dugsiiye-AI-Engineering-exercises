import { createAgent, createTool } from '@inngest/agent-kit';
import { z } from 'zod';
import { readListings } from '../tools.js';

const read = createTool({
  name: 'read_listings',
  description: 'Extract seller page text from URLs produced by Search Agent.',
  parameters: z.object({}),
  handler: async (_, { network, step }) => {
    const { urls, criteria } = network.state.data;
    const pages = await (step ? step.run('extract-seller-pages', () => readListings(urls, criteria)) : readListings(urls, criteria));
    network.state.data.pages = pages;
    return { count: pages.length };
  },
});

export const readAgent = createAgent({
  name: 'Read Agent',
  system: 'Call read_listings once to read the URLs in the shared state.',
  tools: [read],
  tool_choice: 'read_listings',
});
