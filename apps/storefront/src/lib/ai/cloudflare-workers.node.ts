/**
 * Node-mode fallback for Vite tests and local preview. Production Cloudflare
 * builds resolve cloudflare:workers to the native Workers runtime module.
 */
export const env = { AI: undefined };
