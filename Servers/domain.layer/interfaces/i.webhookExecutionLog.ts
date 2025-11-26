import {
  WebhookEntityType,
  WebhookTriggerEvent,
  WebhookExecutionStatus,
} from "../enums/webhook.enum";

export interface IWebhookExecutionLog {
  id?: number;
  webhook_integration_id: number;
  automation_id?: number;
  entity_type: WebhookEntityType;
  entity_id: number;
  trigger_event: WebhookTriggerEvent;
  request_url?: string;
  request_method?: string;
  request_headers?: Record<string, string>;
  request_payload?: Record<string, any>;
  response_status?: number;
  response_body?: Record<string, any>;
  execution_status: WebhookExecutionStatus;
  error_message?: string;
  execution_time_ms?: number;
  retry_count?: number;
  next_retry_at?: Date;
  executed_at?: Date;
  created_at?: Date;
}
