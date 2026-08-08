import 'jsr:@supabase/functions-js@2.110.7/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.110.7';
import { createWebhookHandler } from './handler.ts';

Deno.serve(
  createWebhookHandler({
    env: (name: string): string | undefined => Deno.env.get(name),
    now: (): number => Date.now(),
    randomUUID: (): string => crypto.randomUUID(),
    createClient,
  }),
);
