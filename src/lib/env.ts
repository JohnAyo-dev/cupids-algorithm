import { z } from "zod";

// Validates browser-safe environment variables at startup.
// Failing fast here is better than a confusing error later.
const schema = z.object({
  VITE_SUPABASE_URL: z.string().url().optional(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1).optional(),
});

export const env = schema.parse(import.meta.env);
