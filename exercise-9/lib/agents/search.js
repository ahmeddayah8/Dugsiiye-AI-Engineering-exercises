import { createAgent, createTool } from '@inngest/agent-kit';
import { z } from 'zod';
import { searchListings } from '../tools.js';

const search = createTool({
  name: 'search_listings',
  description: 'Find seller URLs for the configured phone and market.',
  parameters: z.object({}),
  handler: async (_, { network, step }) => {
    const urls = await (step ? step.run('search-seller-pages', () => searchListings(network.state.data.criteria)) : searchListings(network.state.data.criteria));
    network.state.data.urls = urls;
    return { count: urls.length };
  },
});

export const searchAgent = createAgent({
  name: 'Search Agent',
  system: 'Call search_listings once to look up retail listings.',
  tools: [search],
  tool_choice: 'search_listings',
});
