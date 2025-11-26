import { WebhookIntegrationModel } from "../../../domain.layer/models/webhookIntegration/webhookIntegration.model";
import { sendWebhook as sendWebhookService } from "../../webhook/webhookService";
import { WebhookTriggerEvent, WebhookExecutionStatus } from "../../../domain.layer/enums/webhook.enum";

const sendWebhook = async (
  data: any
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { webhook_integration_id, entity_data, trigger_event, automation_id } = data;

    if (!webhook_integration_id) {
      return {
        success: false,
        error: "webhook_integration_id is required",
      };
    }

    if (!entity_data) {
      return {
        success: false,
        error: "entity_data is required",
      };
    }

    // Get webhook integration
    const webhook = await WebhookIntegrationModel.findByIdWithValidation(
      webhook_integration_id
    );

    if (!webhook) {
      return {
        success: false,
        error: `Webhook integration with ID ${webhook_integration_id} not found`,
      };
    }

    if (!webhook.is_active) {
      return {
        success: false,
        error: `Webhook integration with ID ${webhook_integration_id} is not active`,
      };
    }

    // Determine trigger event from data or use default
    const event = trigger_event || WebhookTriggerEvent.UPDATED;

    // Send the webhook
    const executionLog = await sendWebhookService(
      webhook,
      entity_data,
      event,
      automation_id
    );

    // Check if webhook was successful
    if (executionLog.execution_status === WebhookExecutionStatus.SUCCESS) {
      return { success: true };
    } else {
      return {
        success: false,
        error: executionLog.error_message || "Webhook execution failed",
      };
    }
  } catch (error) {
    console.error("Failed to send webhook:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};

export default sendWebhook;
