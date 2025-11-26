import { sequelize } from "../database/db";
import { Transaction } from "sequelize";
import { IWebhookIntegration } from "../domain.layer/interfaces/i.webhookIntegration";
import { WebhookIntegrationModel } from "../domain.layer/models/webhookIntegration/webhookIntegration.model";
import { WebhookEntityType, WebhookPlatformType } from "../domain.layer/enums/webhook.enum";
import { getTenantHash } from "../tools/getTenantHash";
import { IWebhookExecutionLog } from "../domain.layer/interfaces/i.webhookExecutionLog";

export const getAllWebhookIntegrationsQuery = async (
  organizationId: number
): Promise<WebhookIntegrationModel[]> => {
  const tenantHash = getTenantHash(organizationId);

  const webhooks = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_integrations
     WHERE organization_id = :organizationId
     ORDER BY created_at DESC`,
    {
      replacements: { organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
    }
  );

  return webhooks;
};

export const getWebhookIntegrationByIdQuery = async (
  id: number,
  organizationId: number
): Promise<WebhookIntegrationModel | null> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_integrations
     WHERE id = :id AND organization_id = :organizationId`,
    {
      replacements: { id, organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
    }
  );

  return result[0] || null;
};

export const getWebhookIntegrationsByEntityTypeQuery = async (
  entityType: WebhookEntityType,
  organizationId: number
): Promise<WebhookIntegrationModel[]> => {
  const tenantHash = getTenantHash(organizationId);

  const webhooks = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_integrations
     WHERE entity_type = :entityType
     AND organization_id = :organizationId
     AND is_active = true`,
    {
      replacements: { entityType, organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
    }
  );

  return webhooks;
};

export const getWebhookIntegrationsByPlatformQuery = async (
  platformType: WebhookPlatformType,
  organizationId: number
): Promise<WebhookIntegrationModel[]> => {
  const tenantHash = getTenantHash(organizationId);

  const webhooks = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_integrations
     WHERE platform_type = :platformType
     AND organization_id = :organizationId`,
    {
      replacements: { platformType, organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
    }
  );

  return webhooks;
};

export const createWebhookIntegrationQuery = async (
  data: Partial<IWebhookIntegration>,
  organizationId: number,
  transaction: Transaction
): Promise<WebhookIntegrationModel> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `INSERT INTO "${tenantHash}".webhook_integrations (
      organization_id, name, platform_type, url, url_iv, http_method, auth_type,
      auth_config, auth_config_iv, headers, body_template, entity_type, entity_mapping,
      is_active, retry_enabled, max_retries, retry_delay_seconds, timeout_seconds, created_by
    ) VALUES (
      :organization_id, :name, :platform_type, :url, :url_iv, :http_method, :auth_type,
      :auth_config, :auth_config_iv, :headers::jsonb, :body_template::jsonb, :entity_type,
      :entity_mapping::jsonb, :is_active, :retry_enabled, :max_retries, :retry_delay_seconds,
      :timeout_seconds, :created_by
    ) RETURNING *`,
    {
      replacements: {
        organization_id: organizationId,
        name: data.name,
        platform_type: data.platform_type,
        url: data.url,
        url_iv: data.url_iv || null,
        http_method: data.http_method,
        auth_type: data.auth_type,
        auth_config: data.auth_config || null,
        auth_config_iv: data.auth_config_iv || null,
        headers: JSON.stringify(data.headers || {}),
        body_template: JSON.stringify(data.body_template || {}),
        entity_type: data.entity_type,
        entity_mapping: JSON.stringify(data.entity_mapping || {}),
        is_active: data.is_active !== undefined ? data.is_active : true,
        retry_enabled: data.retry_enabled !== undefined ? data.retry_enabled : true,
        max_retries: data.max_retries || 3,
        retry_delay_seconds: data.retry_delay_seconds || 60,
        timeout_seconds: data.timeout_seconds || 30,
        created_by: data.created_by,
      },
      mapToModel: true,
      model: WebhookIntegrationModel,
      transaction,
    }
  );

  return result[0];
};

export const updateWebhookIntegrationByIdQuery = async (
  id: number,
  organizationId: number,
  updateData: Partial<IWebhookIntegration>,
  transaction: Transaction
): Promise<WebhookIntegrationModel | null> => {
  const tenantHash = getTenantHash(organizationId);

  const setClauses: string[] = [];
  const replacements: any = { id, organizationId };

  // Build SET clause dynamically based on provided fields
  const fields = [
    "name",
    "platform_type",
    "url",
    "url_iv",
    "http_method",
    "auth_type",
    "auth_config",
    "auth_config_iv",
    "is_active",
    "retry_enabled",
    "max_retries",
    "retry_delay_seconds",
    "timeout_seconds",
  ];

  fields.forEach((field) => {
    if (updateData[field as keyof IWebhookIntegration] !== undefined) {
      setClauses.push(`${field} = :${field}`);
      replacements[field] = updateData[field as keyof IWebhookIntegration];
    }
  });

  // Handle JSONB fields
  if (updateData.headers !== undefined) {
    setClauses.push("headers = :headers::jsonb");
    replacements.headers = JSON.stringify(updateData.headers);
  }

  if (updateData.body_template !== undefined) {
    setClauses.push("body_template = :body_template::jsonb");
    replacements.body_template = JSON.stringify(updateData.body_template);
  }

  if (updateData.entity_mapping !== undefined) {
    setClauses.push("entity_mapping = :entity_mapping::jsonb");
    replacements.entity_mapping = JSON.stringify(updateData.entity_mapping);
  }

  if (setClauses.length === 0) {
    return null;
  }

  // Always update updated_at
  setClauses.push("updated_at = NOW()");

  const query = `
    UPDATE "${tenantHash}".webhook_integrations
    SET ${setClauses.join(", ")}
    WHERE id = :id AND organization_id = :organizationId
    RETURNING *
  `;

  const result = await sequelize.query(query, {
    replacements,
    mapToModel: true,
    model: WebhookIntegrationModel,
    transaction,
  });

  return result[0] || null;
};

export const deleteWebhookIntegrationByIdQuery = async (
  id: number,
  organizationId: number,
  transaction: Transaction
): Promise<boolean> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `DELETE FROM "${tenantHash}".webhook_integrations
     WHERE id = :id AND organization_id = :organizationId`,
    {
      replacements: { id, organizationId },
      transaction,
    }
  );

  return (result[0] as any).rowCount > 0;
};

export const activateWebhookIntegrationQuery = async (
  id: number,
  organizationId: number,
  transaction: Transaction
): Promise<WebhookIntegrationModel | null> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `UPDATE "${tenantHash}".webhook_integrations
     SET is_active = true, updated_at = NOW()
     WHERE id = :id AND organization_id = :organizationId
     RETURNING *`,
    {
      replacements: { id, organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
      transaction,
    }
  );

  return result[0] || null;
};

export const deactivateWebhookIntegrationQuery = async (
  id: number,
  organizationId: number,
  transaction: Transaction
): Promise<WebhookIntegrationModel | null> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `UPDATE "${tenantHash}".webhook_integrations
     SET is_active = false, updated_at = NOW()
     WHERE id = :id AND organization_id = :organizationId
     RETURNING *`,
    {
      replacements: { id, organizationId },
      mapToModel: true,
      model: WebhookIntegrationModel,
      transaction,
    }
  );

  return result[0] || null;
};

// Execution Log Queries
export const getWebhookExecutionLogsQuery = async (
  webhookId: number,
  organizationId: number,
  limit: number = 100
): Promise<any[]> => {
  const tenantHash = getTenantHash(organizationId);

  const logs = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_execution_logs
     WHERE webhook_integration_id = :webhookId
     ORDER BY created_at DESC
     LIMIT :limit`,
    {
      replacements: { webhookId, limit },
    }
  ) as [IWebhookExecutionLog[], number];

  return logs[0];
};

export const getWebhookExecutionStatsQuery = async (
  webhookId: number,
  organizationId: number
): Promise<any> => {
  const tenantHash = getTenantHash(organizationId);

  const stats = await sequelize.query(
    `SELECT
      COUNT(*) as total,
      COUNT(*) FILTER (WHERE execution_status = 'Success') as successful,
      COUNT(*) FILTER (WHERE execution_status = 'Failed') as failed,
      COUNT(*) FILTER (WHERE execution_status = 'Retrying') as retrying,
      ROUND(
        (COUNT(*) FILTER (WHERE execution_status = 'Success')::numeric /
         NULLIF(COUNT(*), 0) * 100), 1
      ) as success_rate
     FROM "${tenantHash}".webhook_execution_logs
     WHERE webhook_integration_id = :webhookId`,
    {
      replacements: { webhookId },
    }
  ) as [{total: number, successful: number, failed: number, retrying: number, success_rate: number}[], number];

  return stats[0][0] || { total: 0, successful: 0, failed: 0, retrying: 0, success_rate: 0 };
};

export const createWebhookExecutionLogQuery = async (
  organizationId: number,
  data: {
    webhook_integration_id: number;
    automation_id?: number;
    entity_type: string;
    entity_id: number;
    trigger_event: string;
    request_url?: string;
    request_method?: string;
    request_headers?: Record<string, any>;
    request_payload?: Record<string, any>;
    execution_status: string;
  },
  transaction?: Transaction
): Promise<any> => {
  const tenantHash = getTenantHash(organizationId);

  const result = await sequelize.query(
    `INSERT INTO "${tenantHash}".webhook_execution_logs (
      webhook_integration_id, automation_id, entity_type, entity_id, trigger_event,
      request_url, request_method, request_headers, request_payload, execution_status,
      retry_count, executed_at
    ) VALUES (
      :webhook_integration_id, :automation_id, :entity_type, :entity_id, :trigger_event,
      :request_url, :request_method, :request_headers::jsonb, :request_payload::jsonb,
      :execution_status, 0, NOW()
    ) RETURNING *`,
    {
      replacements: {
        webhook_integration_id: data.webhook_integration_id,
        automation_id: data.automation_id || null,
        entity_type: data.entity_type,
        entity_id: data.entity_id,
        trigger_event: data.trigger_event,
        request_url: data.request_url || null,
        request_method: data.request_method || null,
        request_headers: JSON.stringify(data.request_headers || {}),
        request_payload: JSON.stringify(data.request_payload || {}),
        execution_status: data.execution_status,
      },
      transaction,
    }
  ) as [IWebhookExecutionLog[], number];

  return result[0][0];
};

export const updateWebhookExecutionLogQuery = async (
  logId: number,
  organizationId: number,
  updateData: {
    execution_status?: string;
    response_status?: number;
    response_body?: Record<string, any>;
    error_message?: string;
    execution_time_ms?: number;
    retry_count?: number;
    next_retry_at?: Date;
    request_url?: string;
    request_method?: string;
    request_headers?: Record<string, any>;
    request_payload?: Record<string, any>;
  },
  transaction?: Transaction
): Promise<any> => {
  const tenantHash = getTenantHash(organizationId);

  const replacements: any = { logId };

  // Regular fields (non-JSONB)
  const regularFields = [
    "execution_status",
    "response_status",
    "error_message",
    "execution_time_ms",
    "retry_count",
    "next_retry_at",
    "request_url",
    "request_method",
  ];

  const regularSetClauses = regularFields
    .filter((field) => {
      if (updateData[field as keyof typeof updateData] !== undefined) {
        replacements[field] = updateData[field as keyof typeof updateData];
        return true;
      }
      return false;
    })
    .map((field) => `${field} = :${field}`);

  // JSONB fields (need ::jsonb cast)
  const jsonbFields = [
    "response_body",
    "request_headers",
    "request_payload",
  ];

  const jsonbSetClauses = jsonbFields
    .filter((field) => {
      if (updateData[field as keyof typeof updateData] !== undefined) {
        replacements[field] = JSON.stringify(updateData[field as keyof typeof updateData]);
        return true;
      }
      return false;
    })
    .map((field) => `${field} = :${field}::jsonb`);

  const setClauses = [...regularSetClauses, ...jsonbSetClauses];

  if (setClauses.length === 0) {
    return null;
  }

  const query = `
    UPDATE "${tenantHash}".webhook_execution_logs
    SET ${setClauses.join(", ")}
    WHERE id = :logId
    RETURNING *
  `;

  const result = await sequelize.query(query, {
    replacements,
    transaction,
  }) as [IWebhookExecutionLog[], number];

  return result[0][0];
};

export const findLogsForRetryQuery = async (): Promise<any[]> => {
  // This function needs to query across all tenant schemas
  // For now, we'll need to pass organizationId or query from a centralized retry service
  // This is a limitation of the multi-tenant architecture
  // TODO: Implement a retry queue service that stores organizationId with the log
  return [];
};

export const findActiveWebhooksByEntityTypeQuery = async (
  entityType: string,
  organizationId: number
): Promise<WebhookIntegrationModel[]> => {
  const tenantHash = getTenantHash(organizationId);

  const webhooks = await sequelize.query(
    `SELECT * FROM "${tenantHash}".webhook_integrations
     WHERE entity_type = :entityType
     AND is_active = true`,
    {
      replacements: { entityType },
      mapToModel: true,
      model: WebhookIntegrationModel,
    }
  );

  return webhooks;
};
