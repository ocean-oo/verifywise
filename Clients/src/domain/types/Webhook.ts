export type WebhookPlatformType =
  | "JIRA"
  | "ServiceNow"
  | "Asana"
  | "Monday.com"
  | "Linear"
  | "Slack"
  | "Microsoft Teams"
  | "Venminder"
  | "ProcessUnity"
  | "Archer"
  | "LogicManager"
  | "OneTrust"
  | "MLFlow"
  | "Weights & Biases"
  | "Neptune.ai"
  | "Vanta"
  | "Drata"
  | "Secureframe"
  | "Zapier"
  | "Make.com"
  | "Custom";

export type WebhookAuthType =
  | "None"
  | "Basic"
  | "Bearer Token"
  | "API Key"
  | "OAuth 2.0";

export type WebhookHttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type WebhookEntityType =
  | "User"
  | "Organization"
  | "Project"
  | "Risk"
  | "RiskScenario"
  | "Assessment"
  | "AssessmentCompliance"
  | "Control"
  | "ControlCategory"
  | "Vendor"
  | "VendorRisk"
  | "ModelInventory"
  | "ModelRisk"
  | "Task"
  | "TaskAssignee"
  | "Approval"
  | "Audit"
  | "Evidence"
  | "Compliance"
  | "Notification"
  | "Comment"
  | "File";

export type WebhookTriggerEvent =
  | "created"
  | "updated"
  | "deleted"
  | "status_changed"
  | "assigned"
  | "unassigned"
  | "approved"
  | "rejected"
  | "commented";

export type WebhookExecutionStatus = "Success" | "Failed" | "Retrying" | "Pending";

export type WebhookVariableDataType =
  | "String"
  | "Number"
  | "Boolean"
  | "Date"
  | "Object"
  | "Array";

export interface WebhookIntegration {
  id: number;
  organization_id?: number;
  name: string;
  platform_type: WebhookPlatformType;
  url: string;
  http_method: WebhookHttpMethod;
  auth_type: WebhookAuthType;
  auth_config?: Record<string, any>;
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

export interface WebhookExecutionLog {
  id: number;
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

export interface WebhookVariable {
  id: number;
  entity_type: WebhookEntityType;
  variable_key: string;
  variable_path: string;
  data_type: WebhookVariableDataType;
  description?: string;
  is_required?: boolean;
  default_value?: string;
  example_value?: string;
  created_at?: Date;
}

export interface WebhookExecutionStats {
  total: number;
  successful: number;
  failed: number;
  retrying: number;
  success_rate: number;
}

export interface WebhookTestResult {
  success: boolean;
  message: string;
  log?: WebhookExecutionLog;
}

export interface CreateWebhookRequest {
  name: string;
  platform_type: WebhookPlatformType;
  url: string;
  http_method: WebhookHttpMethod;
  auth_type: WebhookAuthType;
  auth_config?: Record<string, any>;
  headers?: Record<string, string>;
  body_template?: Record<string, any>;
  entity_type: WebhookEntityType;
  entity_mapping?: Record<string, string>;
  organization_id?: number;
  is_active?: boolean;
  retry_enabled?: boolean;
  max_retries?: number;
  retry_delay_seconds?: number;
  timeout_seconds?: number;
}

export interface UpdateWebhookRequest extends Partial<CreateWebhookRequest> {}
