import { apiServices } from "./networkServices";
import {
  WebhookIntegration,
  WebhookExecutionLog,
  WebhookVariable,
  WebhookExecutionStats,
  WebhookTestResult,
  CreateWebhookRequest,
  UpdateWebhookRequest,
  WebhookEntityType,
} from "../../domain/types/Webhook";

// API response wrapper type
interface ApiDataResponse<T> {
  success: boolean;
  data: T;
}

export const webhookService = {
  // Webhook Integration Management
  async getAllWebhooks(organizationId?: number): Promise<WebhookIntegration[]> {
    const params = organizationId ? { organizationId } : {};
    const response = await apiServices.get<ApiDataResponse<WebhookIntegration[]>>(
      "/webhooks",
      params
    );
    return response.data.data;
  },

  async getWebhookById(id: number): Promise<WebhookIntegration> {
    const response = await apiServices.get<ApiDataResponse<WebhookIntegration>>(
      `/webhooks/${id}`
    );
    return response.data.data;
  },

  async getWebhooksByEntityType(
    entityType: WebhookEntityType,
    organizationId?: number
  ): Promise<WebhookIntegration[]> {
    const params = organizationId ? { organizationId } : {};
    const response = await apiServices.get<ApiDataResponse<WebhookIntegration[]>>(
      `/webhooks/entity-type/${entityType}`,
      params
    );
    return response.data.data;
  },

  async createWebhook(
    data: CreateWebhookRequest
  ): Promise<WebhookIntegration> {
    const response = await apiServices.post<ApiDataResponse<WebhookIntegration>>(
      "/webhooks",
      data
    );
    return response.data.data;
  },

  async updateWebhook(
    id: number,
    data: UpdateWebhookRequest
  ): Promise<WebhookIntegration> {
    const response = await apiServices.patch<ApiDataResponse<WebhookIntegration>>(
      `/webhooks/${id}`,
      data
    );
    return response.data.data;
  },

  async deleteWebhook(id: number): Promise<void> {
    await apiServices.delete(`/webhooks/${id}`);
  },

  async activateWebhook(id: number): Promise<WebhookIntegration> {
    const response = await apiServices.post<ApiDataResponse<WebhookIntegration>>(
      `/webhooks/${id}/activate`,
      {}
    );
    return response.data.data;
  },

  async deactivateWebhook(id: number): Promise<WebhookIntegration> {
    const response = await apiServices.post<ApiDataResponse<WebhookIntegration>>(
      `/webhooks/${id}/deactivate`,
      {}
    );
    return response.data.data;
  },

  async testWebhook(
    id: number,
    testData?: Record<string, any>
  ): Promise<WebhookTestResult> {
    const response = await apiServices.post<ApiDataResponse<WebhookTestResult>>(
      `/webhooks/${id}/test`,
      { testData }
    );
    return response.data.data;
  },

  // Execution Logs & Stats
  async getWebhookLogs(
    id: number,
    limit: number = 100
  ): Promise<WebhookExecutionLog[]> {
    const response = await apiServices.get<ApiDataResponse<WebhookExecutionLog[]>>(
      `/webhooks/${id}/logs`,
      { limit }
    );
    return response.data.data;
  },

  async getWebhookStats(id: number): Promise<WebhookExecutionStats> {
    const response = await apiServices.get<ApiDataResponse<WebhookExecutionStats>>(
      `/webhooks/${id}/stats`
    );
    return response.data.data;
  },

  // Variables
  async getVariablesByEntityType(
    entityType: WebhookEntityType
  ): Promise<WebhookVariable[]> {
    const response = await apiServices.get<ApiDataResponse<WebhookVariable[]>>(
      `/webhooks/variables/${entityType}`
    );
    return response.data.data;
  },
};
