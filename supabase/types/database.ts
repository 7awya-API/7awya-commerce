export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.5';
  };
  public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      gt_marketplace_ingest_webhook: {
        Args: {
          p_entity_id?: string;
          p_entity_type?: string;
          p_event_type: string;
          p_idempotency_key: string;
          p_occurred_at?: string;
          p_payload?: Json;
          p_project_key: string;
          p_signature_verified?: boolean;
        };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
