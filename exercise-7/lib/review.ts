import { z } from 'zod';

export const requestSchema = z.object({
  cv: z.string().trim().min(50).max(16000),
  job: z.string().trim().min(50).max(16000),
});

export const outputSchema = z.object({
  summary: z.string(),
  requirements: z.array(z.object({
    requirement: z.string(),
    priority: z.enum(['required', 'preferred']),
    status: z.enum(['evidenced', 'partial', 'not shown']),
    evidence: z.string(),
  })),
  improvements: z.array(z.string()),
});

export type Review = z.infer<typeof outputSchema> & { score: number };

export function scoreReview(review: z.infer<typeof outputSchema>): Review {
  let earned = 0;
  let possible = 0;
  for (const item of review.requirements) {
    const weight = item.priority === 'required' ? 2 : 1;
    possible += weight;
    earned += weight * (item.status === 'evidenced' ? 1 : item.status === 'partial' ? 0.5 : 0);
  }
  return { ...review, score: possible ? Math.round(100 * earned / possible) : 0 };
}
