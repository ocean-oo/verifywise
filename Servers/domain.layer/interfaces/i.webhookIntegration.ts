import {
  WebhookPlatformType,
  WebhookAuthType,
  WebhookHttpMethod,
  WebhookEntityType,
} from "../enums/webhook.enum";

export interface IWebhookIntegration {
  id?: number;
  organization_id?: number;
  name: string;
  platform_type: WebhookPlatformType;
  url: string;
  url_iv?: string;
  http_method: WebhookHttpMethod;
  auth_type: WebhookAuthType;
  auth_config?: string;
  auth_config_iv?: string;
  headers?: Record<string, string>;
  body_template?: Record<string, any>;
  entity_type: WebhookEntityType;
  entity_mapping?: Record<string, string>;
  is_active?: boolean;
  retry_enabled?: boolean;
  max_retries?: number;
  retry_delay_seconds?: number;
  timeout_seconds?: number;
  created_by?: number;
  created_at?: Date;
  updated_at?: Date;
}
