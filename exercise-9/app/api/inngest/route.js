import { serve } from 'inngest/next';
import { inngest, findPrice } from '../../../lib/inngest.js';

export const { GET, POST, PUT } = serve({ client: inngest, functions: [findPrice] });
