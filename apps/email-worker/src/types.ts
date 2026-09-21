export type TemplateName =
  | 'welcome'
  | 'email_verification'
  | 'otp'
  | 'password_reset'
  | 'password_changed'
  | 'login_alert'
  | 'order_confirmation'
  | 'payment_confirmation'
  | 'invoice'
  | 'shipping_update'
  | 'security_alert'
  | 'general_notification';

export interface EmailAddress {
  email: string;
  name?: string;
}

export interface EmailMessageBuilder {
  to: string | EmailAddress | Array<string | EmailAddress>;
  from: string | EmailAddress;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string | EmailAddress;
  headers?: Record<string, string>;
}

export interface EmailSendResult {
  messageId: string;
}

export interface SendEmail {
  send(message: EmailMessageBuilder): Promise<EmailSendResult>;
}

export interface Env {
  /** Optional legacy Cloudflare Email Service binding. */
  EMAIL?: SendEmail;
  /** Preferred zero-cost transport while volume stays within the Resend free tier. */
  RESEND_API_KEY?: string;
  EMAIL_TRANSPORT?: 'resend' | 'cloudflare' | string;
  API_SECRET: string;
  SUPABASE_HOOK_SECRETS?: string;
  SUPABASE_URL?: string;
  AUTH_REDIRECT_ORIGINS?: string;
  /** Optional display-only OTP lifetime. Must match the Supabase Auth setting when configured. */
  AUTH_OTP_EXPIRES_MINUTES?: string;
  FROM_EMAIL: string;
  FROM_NAME: string;
  REPLY_TO_EMAIL: string;
  BRAND_DOMAIN: string;
  BRAND_LOGO_URL?: string;
  ENVIRONMENT: 'development' | 'production' | string;
}

export interface SendRequest {
  to: string;
  template: TemplateName;
  data?: Record<string, unknown>;
}

export interface RenderedEmail {
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

export interface TemplateCopy {
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  ctaAr?: string;
  ctaEn?: string;
  ctaUrl?: string;
  noticeAr?: string;
  noticeEn?: string;
  details?: Array<{ labelAr: string; labelEn: string; value: string }>;
  oneTimeCode?: {
    value: string;
    expiresMinutes?: string;
  };
}

export interface SupabaseAuthHookPayload {
  user?: {
    email?: string;
    new_email?: string;
    user_metadata?: Record<string, unknown>;
  };
  email_data?: {
    token?: string;
    token_hash?: string;
    token_new?: string;
    token_hash_new?: string;
    redirect_to?: string;
    email_action_type?: string;
  };
}
