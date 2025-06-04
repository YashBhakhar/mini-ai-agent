import { z } from 'zod';

export const runRequestSchema = z.object({
  prompt: z.string().min(1).max(500),
  tool: z.enum(['web-search', 'calculator'])
});

export function validateRunRequest(data: unknown) {
  return runRequestSchema.safeParse(data);
}
