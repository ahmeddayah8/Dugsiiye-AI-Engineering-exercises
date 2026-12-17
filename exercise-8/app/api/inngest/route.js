import { serve } from 'inngest/next';
import { inngest, approvalWorkflow, dataProcessor } from '../../../lib/workflows.js';
export const { GET, POST, PUT } = serve({ client: inngest, functions: [approvalWorkflow, dataProcessor] });
