import axios, { AxiosRequestConfig, AxiosResponse } from "axios";
import { WebhookIntegrationModel } from "../../domain.layer/models/webhookIntegration/webhookIntegration.model";
import { WebhookExecutionLogModel } from "../../domain.layer/models/webhookExecutionLog/webhookExecutionLog.model";
import {
  WebhookAuthType,
  WebhookEntityType,
  WebhookTriggerEvent,
  WebhookExecutionStatus,
} from "../../domain.layer/enums/webhook.enum";

/**
 * Replace variables in a template with actual entity data
 */
function replaceVariables(
  template: any,
  entityData: Record<string, any>,
  mapping?: Record<string, string>
): any {
  if (typeof template === "string") {
    // Replace {{variable_name}} with actual values
    return template.replace(/\{\{([^}]+)\}\}/g, (match, varName) => {
      const trimmedVarName = varName.trim();

      // Check if there's a custom mapping
      const actualPath = mapping?.[trimmedVarName] || trimmedVarName;

      // Navigate through nested objects using dot notation
      const value = actualPath.split(".").reduce((obj: any, key: string) => {
        return obj?.[key];
      }, entityData);

      return value !== undefined && value !== null ? String(value) : match;
    });
  } else if (Array.isArray(template)) {
    return template.map((item) => replaceVariables(item, entityData, mapping));
  } else if (typeof template === "object" && template !== null) {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(template)) {
      result[key] = replaceVariables(value, entityData, mapping);
    }
    return result;
  }

  return template;
}

/**
 * Build auth headers based on auth type and config
 */
function buildAuthHeaders(
  authType: WebhookAuthType,
  authConfig?: Record<string, any>
): Record<string, string> {
  const headers: Record<string, string> = {};

  switch (authType) {
    case WebhookAuthType.BASIC:
      if (authConfig?.username && authConfig?.password) {
        const credentials = Buffer.from(
          `${authConfig.username}:${authConfig.password}`
        ).toString("base64");
        headers["Authorization"] = `Basic ${credentials}`;
      }
      break;

    case WebhookAuthType.BEARER:
      if (authConfig?.token) {
        headers["Authorization"] = `Bearer ${authConfig.token}`;
      }
      break;

    case WebhookAuthType.API_KEY:
      if (authConfig?.key && authConfig?.value) {
        headers[authConfig.key] = authConfig.value;
      }
      break;

    case WebhookAuthType.OAUTH2:
      if (authConfig?.access_token) {
        headers["Authorization"] = `Bearer ${authConfig.access_token}`;
      }
      break;

    case WebhookAuthType.NONE:
    default:
      // No auth headers
      break;
  }

  return headers;
}

/**
 * Send a webhook to an external system
 */
export async function sendWebhook(
  webhook: WebhookIntegrationModel,
  entityData: Record<string, any>,
  triggerEvent: WebhookTriggerEvent,
  automationId?: number
): Promise<WebhookExecutionLogModel> {
  const startTime = Date.now();

  // Create execution log
  const log = await WebhookExecutionLogModel.createNewExecutionLog(
    webhook.id!,
    webhook.entity_type,
    entityData.id,
    triggerEvent,
    WebhookExecutionStatus.PENDING,
    automationId
  );

  try {
    // Get decrypted URL and auth config
    const url = webhook.getWebhookUrl();
    const authConfig = webhook.getAuthConfig();

    // Build request headers
    const authHeaders = buildAuthHeaders(webhook.auth_type, authConfig);
    const customHeaders = webhook.headers || {};
    const headers = {
      "Content-Type": "application/json",
      ...authHeaders,
      ...customHeaders,
    };

    // Build request payload by replacing variables
    const payload = replaceVariables(
      webhook.body_template,
      entityData,
      webhook.entity_mapping
    );

    // Store request details in log
    log.request_url = url;
    log.request_method = webhook.http_method;
    log.request_headers = headers;
    log.request_payload = payload;
    await log.save();

    // Prepare axios config
    const config: AxiosRequestConfig = {
      method: webhook.http_method,
      url,
      headers,
      timeout: (webhook.timeout_seconds || 30) * 1000,
    };

    // Add body for methods that support it
    if (["POST", "PUT", "PATCH"].includes(webhook.http_method)) {
      config.data = payload;
    }

    const response: AxiosResponse = await axios(config);
    const executionTime = Date.now() - startTime;

    // Mark as success
    await log.markSuccess(
      response.status,
      response.data,
      executionTime
    );

    return log;
  } catch (error: any) {
    const executionTime = Date.now() - startTime;
    const errorMessage = error.response?.data?.message || error.message || "Unknown error";
    const responseStatus = error.response?.status;
    const responseBody = error.response?.data;

    // Mark as failed
    await log.markFailed(
      errorMessage,
      responseStatus,
      responseBody,
      executionTime
    );

    // Schedule retry if enabled
    if (
      webhook.retry_enabled &&
      log.shouldRetry(webhook.max_retries || 3)
    ) {
      await log.scheduleRetry(webhook.retry_delay_seconds || 60);
    }

    return log;
  }
}

/**
 * Retry failed webhooks
 */
export async function retryFailedWebhooks(): Promise<void> {
  try {
    const logsToRetry = await WebhookExecutionLogModel.findLogsForRetry();

    for (const log of logsToRetry) {
      if (!log.webhook_integration) {
        continue;
      }

      const webhook = log.webhook_integration;

      // Check if webhook is still active
      if (!webhook.is_active) {
        await log.markFailed("Webhook integration is inactive");
        continue;
      }

      // Recreate entity data from request payload
      const entityData = {
        id: log.entity_id,
        ...log.request_payload,
      };

      // Retry the webhook
      await sendWebhook(
        webhook,
        entityData,
        log.trigger_event,
        log.automation_id
      );
    }
  } catch (error: any) {}
}

/**
 * Trigger webhooks for an entity event
 */
export async function triggerWebhooksForEntity(
  entityType: WebhookEntityType,
  entityData: Record<string, any>,
  triggerEvent: WebhookTriggerEvent,
  organizationId?: number,
  automationId?: number
): Promise<WebhookExecutionLogModel[]> {
  try {
    // Find all active webhooks for this entity type
    const webhooks = await WebhookIntegrationModel.findActiveByEntityType(
      entityType,
      organizationId
    );

    if (webhooks.length === 0) {
      return [];
    }

    // Send webhooks in parallel
    const results = await Promise.all(
      webhooks.map((webhook) =>
        sendWebhook(webhook, entityData, triggerEvent, automationId)
      )
    );

    return results;
  } catch (error: any) {
    return [];
  }
}

/**
 * Test a webhook integration
 */
export async function testWebhook(
  webhook: WebhookIntegrationModel,
  testData?: Record<string, any>
): Promise<{ success: boolean; message: string; log?: WebhookExecutionLogModel }> {
  try {
    const defaultTestData = {
      id: 1,
      name: "Test Entity",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const entityData = testData || defaultTestData;
    const log = await sendWebhook(
      webhook,
      entityData,
      WebhookTriggerEvent.CREATED
    );

    if (log.execution_status === WebhookExecutionStatus.SUCCESS) {
      return {
        success: true,
        message: "Webhook test successful",
        log,
      };
    } else {
      return {
        success: false,
        message: log.error_message || "Webhook test failed",
        log,
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Webhook test failed",
    };
  }
}
