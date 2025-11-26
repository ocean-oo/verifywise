import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
  BelongsTo,
} from "sequelize-typescript";
import { IWebhookExecutionLog } from "../../interfaces/i.webhookExecutionLog";
import { WebhookIntegrationModel } from "../webhookIntegration/webhookIntegration.model";
import { AutomationModel } from "../automation/automation.model";
import {
  WebhookEntityType,
  WebhookTriggerEvent,
  WebhookExecutionStatus,
} from "../../enums/webhook.enum";
import { ValidationException } from "../../exceptions/custom.exception";

@Table({
  tableName: "webhook_execution_logs",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
})
export class WebhookExecutionLogModel
  extends Model<WebhookExecutionLogModel>
  implements IWebhookExecutionLog
{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id?: number;

  @ForeignKey(() => WebhookIntegrationModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  webhook_integration_id!: number;

  @BelongsTo(() => WebhookIntegrationModel)
  webhook_integration?: WebhookIntegrationModel;

  @ForeignKey(() => AutomationModel)
  @Column({
    type: DataType.INTEGER,
  })
  automation_id?: number;

  @BelongsTo(() => AutomationModel)
  automation?: AutomationModel;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookEntityType)),
    allowNull: false,
  })
  entity_type!: WebhookEntityType;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  entity_id!: number;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookTriggerEvent)),
    allowNull: false,
  })
  trigger_event!: WebhookTriggerEvent;

  @Column({
    type: DataType.TEXT,
  })
  request_url?: string;

  @Column({
    type: DataType.STRING,
  })
  request_method?: string;

  @Column({
    type: DataType.JSONB,
  })
  request_headers?: Record<string, string>;

  @Column({
    type: DataType.JSONB,
  })
  request_payload?: Record<string, any>;

  @Column({
    type: DataType.INTEGER,
  })
  response_status?: number;

  @Column({
    type: DataType.JSONB,
  })
  response_body?: Record<string, any>;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookExecutionStatus)),
    allowNull: false,
  })
  execution_status!: WebhookExecutionStatus;

  @Column({
    type: DataType.TEXT,
  })
  error_message?: string;

  @Column({
    type: DataType.INTEGER,
  })
  execution_time_ms?: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 0,
  })
  retry_count?: number;

  @Column({
    type: DataType.DATE,
  })
  next_retry_at?: Date;

  @Column({
    type: DataType.DATE,
  })
  executed_at?: Date;

  @Column({
    type: DataType.DATE,
  })
  created_at?: Date;

  /**
   * Create a new webhook execution log
   */
  static async createNewExecutionLog(
    webhook_integration_id: number,
    entity_type: WebhookEntityType,
    entity_id: number,
    trigger_event: WebhookTriggerEvent,
    execution_status: WebhookExecutionStatus = WebhookExecutionStatus.PENDING,
    automation_id?: number,
    request_url?: string,
    request_method?: string,
    request_headers?: Record<string, string>,
    request_payload?: Record<string, any>,
  ): Promise<WebhookExecutionLogModel> {
    // Validate required fields
    if (!webhook_integration_id) {
      throw new ValidationException(
        "Webhook Integration ID is required",
        "webhook_integration_id",
        webhook_integration_id,
      );
    }

    if (!entity_type || !Object.values(WebhookEntityType).includes(entity_type)) {
      throw new ValidationException(
        "Valid entity type is required",
        "entity_type",
        entity_type,
      );
    }

    if (!entity_id) {
      throw new ValidationException(
        "Entity ID is required",
        "entity_id",
        entity_id,
      );
    }

    if (!trigger_event || !Object.values(WebhookTriggerEvent).includes(trigger_event)) {
      throw new ValidationException(
        "Valid trigger event is required",
        "trigger_event",
        trigger_event,
      );
    }

    const log = new WebhookExecutionLogModel();
    log.webhook_integration_id = webhook_integration_id;
    log.automation_id = automation_id;
    log.entity_type = entity_type;
    log.entity_id = entity_id;
    log.trigger_event = trigger_event;
    log.request_url = request_url;
    log.request_method = request_method;
    log.request_headers = request_headers;
    log.request_payload = request_payload;
    log.execution_status = execution_status;
    log.retry_count = 0;
    log.executed_at = new Date();
    log.created_at = new Date();

    return log;
  }

  /**
   * Mark execution as successful
   */
  async markSuccess(
    response_status: number,
    response_body?: Record<string, any>,
    execution_time_ms?: number,
  ): Promise<void> {
    this.execution_status = WebhookExecutionStatus.SUCCESS;
    this.response_status = response_status;
    this.response_body = response_body;
    this.execution_time_ms = execution_time_ms;
    this.error_message = undefined;
    this.next_retry_at = undefined;
    await this.save();
  }

  /**
   * Mark execution as failed
   */
  async markFailed(
    error_message: string,
    response_status?: number,
    response_body?: Record<string, any>,
    execution_time_ms?: number,
  ): Promise<void> {
    this.execution_status = WebhookExecutionStatus.FAILED;
    this.error_message = error_message;
    this.response_status = response_status;
    this.response_body = response_body;
    this.execution_time_ms = execution_time_ms;
    await this.save();
  }

  /**
   * Schedule retry
   */
  async scheduleRetry(delay_seconds: number): Promise<void> {
    this.execution_status = WebhookExecutionStatus.RETRYING;
    this.retry_count = (this.retry_count || 0) + 1;
    this.next_retry_at = new Date(Date.now() + delay_seconds * 1000);
    await this.save();
  }

  /**
   * Check if retry is needed
   */
  shouldRetry(max_retries: number): boolean {
    return (
      this.execution_status === WebhookExecutionStatus.FAILED &&
      (this.retry_count || 0) < max_retries
    );
  }

  /**
   * Find logs by webhook integration
   */
  static async findByWebhookIntegration(
    webhook_integration_id: number,
    limit: number = 100,
  ): Promise<WebhookExecutionLogModel[]> {
    return await WebhookExecutionLogModel.findAll({
      where: { webhook_integration_id },
      limit,
      order: [["created_at", "DESC"]],
      include: [
        { model: WebhookIntegrationModel, as: "webhook_integration" },
        { model: AutomationModel, as: "automation" },
      ],
    });
  }

  /**
   * Find logs by entity
   */
  static async findByEntity(
    entity_type: WebhookEntityType,
    entity_id: number,
    limit: number = 50,
  ): Promise<WebhookExecutionLogModel[]> {
    return await WebhookExecutionLogModel.findAll({
      where: { entity_type, entity_id },
      limit,
      order: [["created_at", "DESC"]],
      include: [
        { model: WebhookIntegrationModel, as: "webhook_integration" },
        { model: AutomationModel, as: "automation" },
      ],
    });
  }

  /**
   * Find failed logs that need retry
   */
  static async findLogsForRetry(): Promise<WebhookExecutionLogModel[]> {
    const now = new Date();
    return await WebhookExecutionLogModel.findAll({
      where: {
        execution_status: WebhookExecutionStatus.RETRYING,
        next_retry_at: {
          [require("sequelize").Op.lte]: now,
        },
      },
      include: [{ model: WebhookIntegrationModel, as: "webhook_integration" }],
    });
  }

  /**
   * Get execution statistics for a webhook
   */
  static async getExecutionStats(
    webhook_integration_id: number,
  ): Promise<{
    total: number;
    successful: number;
    failed: number;
    retrying: number;
    success_rate: number;
  }> {
    const logs = await WebhookExecutionLogModel.findAll({
      where: { webhook_integration_id },
    });

    const total = logs.length;
    const successful = logs.filter(
      (log) => log.execution_status === WebhookExecutionStatus.SUCCESS,
    ).length;
    const failed = logs.filter(
      (log) => log.execution_status === WebhookExecutionStatus.FAILED,
    ).length;
    const retrying = logs.filter(
      (log) => log.execution_status === WebhookExecutionStatus.RETRYING,
    ).length;

    const success_rate = total > 0 ? (successful / total) * 100 : 0;

    return {
      total,
      successful,
      failed,
      retrying,
      success_rate,
    };
  }

  /**
   * Convert to JSON
   */
  toJSON(): any {
    return {
      id: this.id,
      webhook_integration_id: this.webhook_integration_id,
      automation_id: this.automation_id,
      entity_type: this.entity_type,
      entity_id: this.entity_id,
      trigger_event: this.trigger_event,
      request_url: this.request_url,
      request_method: this.request_method,
      request_headers: this.request_headers,
      request_payload: this.request_payload,
      response_status: this.response_status,
      response_body: this.response_body,
      execution_status: this.execution_status,
      error_message: this.error_message,
      execution_time_ms: this.execution_time_ms,
      retry_count: this.retry_count,
      next_retry_at: this.next_retry_at,
      executed_at: this.executed_at,
      created_at: this.created_at,
    };
  }
}
