import { isEmail, trustedHttpsRedirect } from './security.ts';
import type { Env, SupabaseAuthHookPayload, TemplateName } from './types.ts';

export interface MappedAuthEmail {
  to: string;
  template: TemplateName;
  data: Record<string, unknown>;
}

function supabaseOrigin(env: Env): string | null {
  if (!env.SUPABASE_URL) return null;
  try {
    const parsed = new URL(env.SUPABASE_URL);
    if (parsed.protocol !== 'https:' || !parsed.hostname.endsWith('.supabase.co')) return null;
    if (
      parsed.username ||
      parsed.password ||
      parsed.port ||
      (parsed.pathname !== '/' && parsed.pathname !== '')
    )
      return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

function confirmationUrl(
  env: Env,
  tokenHash: string,
  action: string,
  redirectTo: unknown,
): string | null {
  const origin = supabaseOrigin(env);
  if (!origin || !tokenHash) return null;
  const redirect = trustedHttpsRedirect(
    redirectTo,
    env.AUTH_REDIRECT_ORIGINS ?? 'https://store.garhy.tech,https://garhy.ai',
    'https://store.garhy.tech/reset-password',
  );
  const target = new URL('/auth/v1/verify', origin);
  target.searchParams.set('token', tokenHash);
  target.searchParams.set('type', action);
  target.searchParams.set('redirect_to', redirect);
  return target.toString();
}

export function mapSupabaseAuthEmail(
  env: Env,
  payload: SupabaseAuthHookPayload,
): MappedAuthEmail | null {
  const user = payload.user;
  const emailData = payload.email_data;
  const to = user?.email;
  const action = emailData?.email_action_type;
  if (!isEmail(to) || typeof action !== 'string') return null;

  const metadata = user?.user_metadata ?? {};
  const name = typeof metadata.full_name === 'string' ? metadata.full_name : '';
  const code = emailData?.token ?? '';

  // GARHY Store uses one six-digit email-code flow for first-time signup and
  // returning-user passwordless entry. The hook receives the same Supabase
  // token that the storefront verifies with verifyOtp({ type: 'email' }).
  if (action === 'signup' || action === 'magiclink' || action === 'reauthentication') {
    return /^\d{6}$/.test(code)
      ? {
          to,
          template: 'otp',
          data: {
            name,
            code,
            expiresMinutes: env.AUTH_OTP_EXPIRES_MINUTES,
          },
        }
      : null;
  }

  if (action === 'recovery') {
    const resetUrl = confirmationUrl(
      env,
      emailData?.token_hash ?? '',
      action,
      emailData?.redirect_to,
    );
    return resetUrl ? { to, template: 'password_reset', data: { name, resetUrl } } : null;
  }

  if (action === 'password_changed_notification') {
    return {
      to,
      template: 'password_changed',
      data: { name, securityUrl: 'https://store.garhy.tech/account' },
    };
  }

  return null;
}
