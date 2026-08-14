import '@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from '@supabase/supabase-js';
import { createWebhookHandler } from './handler.ts';

Deno.serve(
  createWebhookHandler({
    env: (name: string): string | undefined => Deno.env.get(name),
    now: (): number => Date.now(),
    randomUUID: (): string => crypto.randomUUID(),
    createClient,
  }),
);
