import {
  WebhookEntityType,
  WebhookVariableDataType,
} from "../enums/webhook.enum";

export interface IWebhookVariable {
  id?: number;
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
