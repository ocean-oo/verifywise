import { Request, Response } from "express";
import { STATUS_CODE } from "../utils/statusCode.utils";
import { sequelize } from "../database/db";
import {
  ValidationException,
  BusinessLogicException,
  NotFoundException,
} from "../domain.layer/exceptions/custom.exception";
import logger, { logStructured } from "../utils/logger/fileLogger";
import {
  getAllWebhookIntegrationsQuery,
  getWebhookIntegrationByIdQuery,
  getWebhookIntegrationsByEntityTypeQuery,
  getWebhookIntegrationsByPlatformQuery,
  createWebhookIntegrationQuery,
  updateWebhookIntegrationByIdQuery,
  deleteWebhookIntegrationByIdQuery,
  activateWebhookIntegrationQuery,
  deactivateWebhookIntegrationQuery,
  getWebhookExecutionLogsQuery,
  getWebhookExecutionStatsQuery,
} from "../utils/webhookIntegration.utils";
import { WebhookIntegrationModel } from "../domain.layer/models/webhookIntegration/webhookIntegration.model";
import { WebhookExecutionLogModel } from "../domain.layer/models/webhookExecutionLog/webhookExecutionLog.model";
import { WebhookVariableModel } from "../domain.layer/models/webhookVariable/webhookVariable.model";
import { testWebhook } from "../services/webhook/webhookService";
import {
  WebhookEntityType,
  WebhookPlatformType,
  WebhookAuthType,
  WebhookHttpMethod,
} from "../domain.layer/enums/webhook.enum";

const fileName = "webhookIntegration.ctrl.ts";

/**
 * Get all webhook integrations
 */
export async function getAllWebhookIntegrations(
  req: Request,
  res: Response
): Promise<any> {
  const functionName = "getAllWebhookIntegrations";
  logStructured(
    "processing",
    "starting getAllWebhookIntegrations",
    functionName,
    fileName
  );

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhooks = await getAllWebhookIntegrationsQuery(organizationId);

    logStructured(
      "successful",
      `${webhooks.length} webhook integrations found`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200](webhooks.map((w) => w.toSafeJSON())));
  } catch (error) {
    logStructured(
      "error",
      "failed to retrieve webhook integrations",
      functionName,
      fileName
    );
    logger.error("❌ Error in getAllWebhookIntegrations:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Get webhook integration by ID
 */
export async function getWebhookIntegrationById(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "getWebhookIntegrationById";
  logStructured(
    "processing",
    `fetching webhook integration by ID: ${requestId}`,
    functionName,
    fileName
  );

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!webhook) {
      logStructured(
        "error",
        `webhook integration not found: ID ${requestId}`,
        functionName,
        fileName
      );
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    logStructured(
      "successful",
      `webhook integration found: ID ${requestId}`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200](webhook.toSafeJSON()));
  } catch (error) {
    logStructured(
      "error",
      `failed to fetch webhook integration: ID ${requestId}`,
      functionName,
      fileName
    );
    logger.error("❌ Error in getWebhookIntegrationById:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Get webhooks by entity type
 */
export async function getWebhooksByEntityType(
  req: Request,
  res: Response
): Promise<any> {
  const functionName = "getWebhooksByEntityType";
  const entityType = req.params.entityType as WebhookEntityType;

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhooks = await getWebhookIntegrationsByEntityTypeQuery(
      entityType,
      organizationId
    );

    return res.status(200).json(STATUS_CODE[200](webhooks.map((w) => w.toSafeJSON())));
  } catch (error) {
    logger.error("❌ Error in getWebhooksByEntityType:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Create a new webhook integration
 */
export async function createWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const functionName = "createWebhookIntegration";
  logStructured(
    "processing",
    "starting createWebhookIntegration",
    functionName,
    fileName
  );

  const transaction = await sequelize.transaction();

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      await transaction.rollback();
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const {
      name,
      platform_type,
      url,
      http_method,
      auth_type,
      auth_config,
      headers,
      body_template,
      entity_type,
      entity_mapping,
      is_active,
      retry_enabled,
      max_retries,
      retry_delay_seconds,
      timeout_seconds,
    } = req.body;

    // Get created_by from authenticated user
    const created_by = req.userId;

    // Create webhook integration using model factory for validation and encryption
    const webhook = await WebhookIntegrationModel.createNewWebhookIntegration(
      name,
      platform_type,
      url,
      http_method,
      auth_type,
      entity_type,
      organizationId,
      auth_config,
      headers,
      body_template,
      entity_mapping,
      created_by,
      is_active,
      retry_enabled,
      max_retries,
      retry_delay_seconds,
      timeout_seconds
    );

    // Use raw SQL query to insert into tenant schema
    const createdWebhook = await createWebhookIntegrationQuery(
      {
        name: webhook.name,
        platform_type: webhook.platform_type,
        url: webhook.url,
        url_iv: webhook.url_iv,
        http_method: webhook.http_method,
        auth_type: webhook.auth_type,
        auth_config: webhook.auth_config,
        auth_config_iv: webhook.auth_config_iv,
        headers: webhook.headers,
        body_template: webhook.body_template,
        entity_type: webhook.entity_type,
        entity_mapping: webhook.entity_mapping,
        is_active: webhook.is_active,
        retry_enabled: webhook.retry_enabled,
        max_retries: webhook.max_retries,
        retry_delay_seconds: webhook.retry_delay_seconds,
        timeout_seconds: webhook.timeout_seconds,
        created_by: webhook.created_by,
      },
      organizationId,
      transaction
    );

    await transaction.commit();

    logStructured(
      "successful",
      `webhook integration created: ${createdWebhook.id}`,
      functionName,
      fileName
    );

    return res.status(201).json(STATUS_CODE[201](createdWebhook.toSafeJSON()));
  } catch (error) {
    await transaction.rollback();

    if (error instanceof ValidationException) {
      logStructured(
        "error",
        `validation error: ${error.message}`,
        functionName,
        fileName
      );
      return res.status(400).json(STATUS_CODE[400](error.message));
    }

    logStructured(
      "error",
      "failed to create webhook integration",
      functionName,
      fileName
    );
    logger.error("❌ Error in createWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Update a webhook integration
 */
export async function updateWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "updateWebhookIntegration";
  logStructured(
    "processing",
    `updating webhook integration: ID ${requestId}`,
    functionName,
    fileName
  );

  const transaction = await sequelize.transaction();

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      await transaction.rollback();
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    // Fetch existing webhook
    const existingWebhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!existingWebhook) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    // Use model for validation and encryption
    await existingWebhook.updateWebhookIntegration(req.body);

    // Prepare update data
    const updateData: any = {};
    const fields = [
      "name", "platform_type", "url", "url_iv", "http_method", "auth_type",
      "auth_config", "auth_config_iv", "headers", "body_template", "entity_type",
      "entity_mapping", "is_active", "retry_enabled", "max_retries",
      "retry_delay_seconds", "timeout_seconds"
    ];

    fields.forEach((field) => {
      if ((existingWebhook as any)[field] !== undefined) {
        updateData[field] = (existingWebhook as any)[field];
      }
    });

    // Use raw SQL query to update in tenant schema
    const updatedWebhook = await updateWebhookIntegrationByIdQuery(
      requestId,
      organizationId,
      updateData,
      transaction
    );

    if (!updatedWebhook) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Failed to update webhook integration"));
    }

    await transaction.commit();

    logStructured(
      "successful",
      `webhook integration updated: ID ${requestId}`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200](updatedWebhook.toSafeJSON()));
  } catch (error) {
    await transaction.rollback();

    if (error instanceof ValidationException) {
      logStructured(
        "error",
        `validation error: ${error.message}`,
        functionName,
        fileName
      );
      return res.status(400).json(STATUS_CODE[400](error.message));
    }

    logStructured(
      "error",
      `failed to update webhook integration: ID ${requestId}`,
      functionName,
      fileName
    );
    logger.error("❌ Error in updateWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Delete a webhook integration
 */
export async function deleteWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "deleteWebhookIntegration";
  logStructured(
    "processing",
    `deleting webhook integration: ID ${requestId}`,
    functionName,
    fileName
  );

  const transaction = await sequelize.transaction();

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      await transaction.rollback();
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    // Verify webhook exists in the tenant schema
    const webhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!webhook) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    const deleted = await deleteWebhookIntegrationByIdQuery(requestId, organizationId, transaction);

    if (!deleted) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    await transaction.commit();

    logStructured(
      "successful",
      `webhook integration deleted: ID ${requestId}`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200]({ message: "Webhook integration deleted successfully" }));
  } catch (error) {
    await transaction.rollback();

    logStructured(
      "error",
      `failed to delete webhook integration: ID ${requestId}`,
      functionName,
      fileName
    );
    logger.error("❌ Error in deleteWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Activate a webhook integration
 */
export async function activateWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "activateWebhookIntegration";
  const transaction = await sequelize.transaction();

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      await transaction.rollback();
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhook = await activateWebhookIntegrationQuery(requestId, organizationId, transaction);

    if (!webhook) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    await transaction.commit();

    logStructured(
      "successful",
      `webhook integration activated: ID ${requestId}`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200](webhook.toSafeJSON()));
  } catch (error) {
    await transaction.rollback();
    logger.error("❌ Error in activateWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Deactivate a webhook integration
 */
export async function deactivateWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "deactivateWebhookIntegration";
  const transaction = await sequelize.transaction();

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      await transaction.rollback();
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhook = await deactivateWebhookIntegrationQuery(requestId, organizationId, transaction);

    if (!webhook) {
      await transaction.rollback();
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    await transaction.commit();

    logStructured(
      "successful",
      `webhook integration deactivated: ID ${requestId}`,
      functionName,
      fileName
    );

    return res.status(200).json(STATUS_CODE[200](webhook.toSafeJSON()));
  } catch (error) {
    await transaction.rollback();
    logger.error("❌ Error in deactivateWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Test a webhook integration
 */
export async function testWebhookIntegration(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "testWebhookIntegration";
  logStructured(
    "processing",
    `testing webhook integration: ID ${requestId}`,
    functionName,
    fileName
  );

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    const webhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!webhook) {
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    const testData = req.body.testData;

    const result = await testWebhook(webhook, testData);

    if (result.success) {
      logStructured(
        "successful",
        `webhook test successful: ID ${requestId}`,
        functionName,
        fileName
      );
      return res.status(200).json(STATUS_CODE[200](result));
    } else {
      logStructured(
        "error",
        `webhook test failed: ID ${requestId}`,
        functionName,
        fileName
      );
      return res.status(400).json(STATUS_CODE[400](result.message));
    }
  } catch (error) {
    logger.error("❌ Error in testWebhookIntegration:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Get execution logs for a webhook
 */
export async function getWebhookExecutionLogs(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "getWebhookExecutionLogs";
  const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    // First verify the webhook exists and belongs to the organization
    const webhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!webhook) {
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    const logs = await getWebhookExecutionLogsQuery(requestId, organizationId, limit);

    return res.status(200).json(STATUS_CODE[200](logs));
  } catch (error) {
    logger.error("❌ Error in getWebhookExecutionLogs:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Get execution statistics for a webhook
 */
export async function getWebhookExecutionStats(
  req: Request,
  res: Response
): Promise<any> {
  const requestId = parseInt(req.params.id);
  const functionName = "getWebhookExecutionStats";

  try {
    // Get organizationId from authenticated user
    const organizationId = req.organizationId;

    if (!organizationId) {
      return res.status(400).json(STATUS_CODE[400]("Organization ID is required"));
    }

    // First verify the webhook exists and belongs to the organization
    const webhook = await getWebhookIntegrationByIdQuery(requestId, organizationId);

    if (!webhook) {
      return res.status(404).json(STATUS_CODE[404]("Webhook integration not found"));
    }

    const stats = await getWebhookExecutionStatsQuery(requestId, organizationId);

    return res.status(200).json(STATUS_CODE[200](stats));
  } catch (error) {
    logger.error("❌ Error in getWebhookExecutionStats:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}

/**
 * Get available variables for an entity type
 */
export async function getWebhookVariablesByEntityType(
  req: Request,
  res: Response
): Promise<any> {
  const entityType = req.params.entityType as WebhookEntityType;
  const functionName = "getWebhookVariablesByEntityType";

  try {
    const variables = await WebhookVariableModel.findByEntityType(entityType);

    return res.status(200).json(STATUS_CODE[200](variables.map((v) => v.toJSON())));
  } catch (error) {
    logger.error("❌ Error in getWebhookVariablesByEntityType:", error);
    return res.status(500).json(STATUS_CODE[500]((error as Error).message));
  }
}
