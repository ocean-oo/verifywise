import {
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
  BelongsTo,
} from "sequelize-typescript";
import { IWebhookIntegration } from "../../interfaces/i.webhookIntegration";
import { UserModel } from "../user/user.model";
import { OrganizationModel } from "../organization/organization.model";
import { numberValidation } from "../../validations/number.valid";
import {
  ValidationException,
  NotFoundException,
} from "../../exceptions/custom.exception";
import { decryptText, encryptText } from "../../../tools/createSecureValue";
import {
  WebhookPlatformType,
  WebhookAuthType,
  WebhookHttpMethod,
  WebhookEntityType,
} from "../../enums/webhook.enum";

@Table({
  tableName: "webhook_integrations",
  timestamps: true,
  underscored: true,
})
export class WebhookIntegrationModel
  extends Model<WebhookIntegrationModel>
  implements IWebhookIntegration
{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id?: number;

  @ForeignKey(() => OrganizationModel)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  organization_id?: number;

  @BelongsTo(() => OrganizationModel)
  organization?: OrganizationModel;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name!: string;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookPlatformType)),
    allowNull: false,
  })
  platform_type!: WebhookPlatformType;

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  url!: string;

  @Column({
    type: DataType.STRING,
  })
  url_iv?: string;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookHttpMethod)),
    allowNull: false,
    defaultValue: WebhookHttpMethod.POST,
  })
  http_method!: WebhookHttpMethod;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookAuthType)),
    allowNull: false,
    defaultValue: WebhookAuthType.NONE,
  })
  auth_type!: WebhookAuthType;

  @Column({
    type: DataType.TEXT,
  })
  auth_config?: string;

  @Column({
    type: DataType.STRING,
  })
  auth_config_iv?: string;

  @Column({
    type: DataType.JSONB,
    defaultValue: {},
  })
  headers?: Record<string, string>;

  @Column({
    type: DataType.JSONB,
    defaultValue: {},
  })
  body_template?: Record<string, any>;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookEntityType)),
    allowNull: false,
  })
  entity_type!: WebhookEntityType;

  @Column({
    type: DataType.JSONB,
    defaultValue: {},
  })
  entity_mapping?: Record<string, string>;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  is_active?: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  retry_enabled?: boolean;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 3,
  })
  max_retries?: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 60,
  })
  retry_delay_seconds?: number;

  @Column({
    type: DataType.INTEGER,
    defaultValue: 30,
  })
  timeout_seconds?: number;

  @ForeignKey(() => UserModel)
  @Column({
    type: DataType.INTEGER,
  })
  created_by?: number;

  @BelongsTo(() => UserModel)
  creator?: UserModel;

  @Column({
    type: DataType.DATE,
  })
  created_at?: Date;

  @Column({
    type: DataType.DATE,
  })
  updated_at?: Date;

  /**
   * Create a new webhook integration with comprehensive validation
   */
  static async createNewWebhookIntegration(
    name: string,
    platform_type: WebhookPlatformType,
    url: string,
    http_method: WebhookHttpMethod,
    auth_type: WebhookAuthType,
    entity_type: WebhookEntityType,
    organization_id?: number,
    auth_config?: Record<string, any>,
    headers?: Record<string, string>,
    body_template?: Record<string, any>,
    entity_mapping?: Record<string, string>,
    created_by?: number,
    is_active: boolean = true,
    retry_enabled: boolean = true,
    max_retries: number = 3,
    retry_delay_seconds: number = 60,
    timeout_seconds: number = 30,
  ): Promise<WebhookIntegrationModel> {
    // Validate required fields
    if (!name || name.trim().length === 0) {
      throw new ValidationException(
        "Webhook name is required",
        "name",
        name,
      );
    }

    if (!platform_type || !Object.values(WebhookPlatformType).includes(platform_type)) {
      throw new ValidationException(
        "Valid platform type is required",
        "platform_type",
        platform_type,
      );
    }

    if (!url || url.trim().length === 0) {
      throw new ValidationException("Webhook URL is required", "url", url);
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch (error) {
      throw new ValidationException(
        "Invalid URL format",
        "url",
        url,
      );
    }

    if (!http_method || !Object.values(WebhookHttpMethod).includes(http_method)) {
      throw new ValidationException(
        "Valid HTTP method is required",
        "http_method",
        http_method,
      );
    }

    if (!auth_type || !Object.values(WebhookAuthType).includes(auth_type)) {
      throw new ValidationException(
        "Valid auth type is required",
        "auth_type",
        auth_type,
      );
    }

    if (!entity_type || !Object.values(WebhookEntityType).includes(entity_type)) {
      throw new ValidationException(
        "Valid entity type is required",
        "entity_type",
        entity_type,
      );
    }

    // Validate organization if provided
    if (organization_id !== undefined && !numberValidation(organization_id, 1)) {
      throw new ValidationException(
        "Valid Organization ID is required (must be >= 1)",
        "organization_id",
        organization_id,
      );
    }

    // Validate user if provided
    if (created_by !== undefined && !numberValidation(created_by, 1)) {
      throw new ValidationException(
        "Valid User ID is required (must be >= 1)",
        "created_by",
        created_by,
      );
    }

    // Encrypt sensitive data
    const { iv: urlIv, value: encryptedUrl } = encryptText(url.trim());

    let encryptedAuthConfig: string | undefined;
    let authConfigIv: string | undefined;

    if (auth_config && Object.keys(auth_config).length > 0) {
      const authConfigString = JSON.stringify(auth_config);
      const encrypted = encryptText(authConfigString);
      encryptedAuthConfig = encrypted.value;
      authConfigIv = encrypted.iv;
    }

    // Create and return the webhook integration model instance
    const webhook = new WebhookIntegrationModel();
    webhook.name = name.trim();
    webhook.platform_type = platform_type;
    webhook.url = encryptedUrl;
    webhook.url_iv = urlIv;
    webhook.http_method = http_method;
    webhook.auth_type = auth_type;
    webhook.auth_config = encryptedAuthConfig;
    webhook.auth_config_iv = authConfigIv;
    webhook.headers = headers || {};
    webhook.body_template = body_template || {};
    webhook.entity_type = entity_type;
    webhook.entity_mapping = entity_mapping || {};
    webhook.organization_id = organization_id;
    webhook.created_by = created_by;
    webhook.is_active = is_active;
    webhook.retry_enabled = retry_enabled;
    webhook.max_retries = max_retries;
    webhook.retry_delay_seconds = retry_delay_seconds;
    webhook.timeout_seconds = timeout_seconds;
    webhook.created_at = new Date();

    return webhook;
  }

  /**
   * Update webhook integration information with validation
   */
  async updateWebhookIntegration(updateData: {
    name?: string;
    platform_type?: WebhookPlatformType;
    url?: string;
    http_method?: WebhookHttpMethod;
    auth_type?: WebhookAuthType;
    auth_config?: Record<string, any>;
    headers?: Record<string, string>;
    body_template?: Record<string, any>;
    entity_type?: WebhookEntityType;
    entity_mapping?: Record<string, string>;
    is_active?: boolean;
    retry_enabled?: boolean;
    max_retries?: number;
    retry_delay_seconds?: number;
    timeout_seconds?: number;
  }): Promise<void> {
    if (updateData.name !== undefined) {
      if (!updateData.name || updateData.name.trim().length === 0) {
        throw new ValidationException(
          "Name cannot be empty",
          "name",
          updateData.name,
        );
      }
      this.name = updateData.name.trim();
    }

    if (updateData.platform_type !== undefined) {
      this.platform_type = updateData.platform_type;
    }

    if (updateData.url !== undefined) {
      if (!updateData.url || updateData.url.trim().length === 0) {
        throw new ValidationException(
          "URL cannot be empty",
          "url",
          updateData.url,
        );
      }
      // Validate URL format
      try {
        new URL(updateData.url);
      } catch (error) {
        throw new ValidationException(
          "Invalid URL format",
          "url",
          updateData.url,
        );
      }
      const { iv: urlIv, value: encryptedUrl } = encryptText(updateData.url.trim());
      this.url = encryptedUrl;
      this.url_iv = urlIv;
    }

    if (updateData.http_method !== undefined) {
      this.http_method = updateData.http_method;
    }

    if (updateData.auth_type !== undefined) {
      this.auth_type = updateData.auth_type;
    }

    if (updateData.auth_config !== undefined) {
      if (updateData.auth_config && Object.keys(updateData.auth_config).length > 0) {
        const authConfigString = JSON.stringify(updateData.auth_config);
        const encrypted = encryptText(authConfigString);
        this.auth_config = encrypted.value;
        this.auth_config_iv = encrypted.iv;
      } else {
        this.auth_config = undefined;
        this.auth_config_iv = undefined;
      }
    }

    if (updateData.headers !== undefined) {
      this.headers = updateData.headers;
    }

    if (updateData.body_template !== undefined) {
      this.body_template = updateData.body_template;
    }

    if (updateData.entity_type !== undefined) {
      this.entity_type = updateData.entity_type;
    }

    if (updateData.entity_mapping !== undefined) {
      this.entity_mapping = updateData.entity_mapping;
    }

    if (updateData.is_active !== undefined) {
      this.is_active = updateData.is_active;
    }

    if (updateData.retry_enabled !== undefined) {
      this.retry_enabled = updateData.retry_enabled;
    }

    if (updateData.max_retries !== undefined) {
      this.max_retries = updateData.max_retries;
    }

    if (updateData.retry_delay_seconds !== undefined) {
      this.retry_delay_seconds = updateData.retry_delay_seconds;
    }

    if (updateData.timeout_seconds !== undefined) {
      this.timeout_seconds = updateData.timeout_seconds;
    }

    this.updated_at = new Date();
  }

  /**
   * Get Webhook URL (decrypted)
   */
  getWebhookUrl(): string {
    return decryptText({ iv: this.url_iv || "", value: this.url }).data || "";
  }

  /**
   * Get Auth Config (decrypted)
   */
  getAuthConfig(): Record<string, any> | undefined {
    if (!this.auth_config || !this.auth_config_iv) {
      return undefined;
    }
    const decrypted = decryptText({
      iv: this.auth_config_iv,
      value: this.auth_config,
    });
    try {
      return JSON.parse(decrypted.data || "{}");
    } catch (error) {
      return undefined;
    }
  }

  /**
   * Activate webhook
   */
  async activate(): Promise<void> {
    this.is_active = true;
    await this.save();
  }

  /**
   * Deactivate webhook
   */
  async deactivate(): Promise<void> {
    this.is_active = false;
    await this.save();
  }

  /**
   * Convert webhook integration model to JSON representation
   */
  toJSON(): any {
    return {
      id: this.id,
      organization_id: this.organization_id,
      name: this.name,
      platform_type: this.platform_type,
      http_method: this.http_method,
      auth_type: this.auth_type,
      headers: this.headers,
      body_template: this.body_template,
      entity_type: this.entity_type,
      entity_mapping: this.entity_mapping,
      is_active: this.is_active,
      retry_enabled: this.retry_enabled,
      max_retries: this.max_retries,
      retry_delay_seconds: this.retry_delay_seconds,
      timeout_seconds: this.timeout_seconds,
      created_by: this.created_by,
      created_at: this.created_at,
      updated_at: this.updated_at,
    };
  }

  /**
   * Convert webhook integration model to safe JSON (includes decrypted URL for display)
   */
  toSafeJSON(): any {
    return {
      ...this.toJSON(),
      url: this.getWebhookUrl(),
    };
  }

  /**
   * Static method to find webhook by ID with validation
   */
  static async findByIdWithValidation(
    id: number,
  ): Promise<WebhookIntegrationModel> {
    if (!numberValidation(id, 1)) {
      throw new ValidationException(
        "Valid ID is required (must be >= 1)",
        "id",
        id,
      );
    }

    const webhook = await WebhookIntegrationModel.findByPk(id, {
      include: [
        { model: UserModel, as: "creator" },
        { model: OrganizationModel, as: "organization" },
      ],
    });

    if (!webhook) {
      throw new NotFoundException(
        "Webhook Integration not found",
        "webhookIntegration",
        id,
      );
    }

    return webhook;
  }

  /**
   * Find webhooks by organization
   */
  static async findByOrganization(
    organization_id: number,
  ): Promise<WebhookIntegrationModel[]> {
    return await WebhookIntegrationModel.findAll({
      where: { organization_id },
      include: [
        { model: UserModel, as: "creator" },
        { model: OrganizationModel, as: "organization" },
      ],
    });
  }

  /**
   * Find active webhooks by entity type
   */
  static async findActiveByEntityType(
    entity_type: WebhookEntityType,
    organization_id?: number,
  ): Promise<WebhookIntegrationModel[]> {
    const where: any = {
      entity_type,
      is_active: true,
    };

    if (organization_id !== undefined) {
      where.organization_id = organization_id;
    }

    return await WebhookIntegrationModel.findAll({ where });
  }
}
