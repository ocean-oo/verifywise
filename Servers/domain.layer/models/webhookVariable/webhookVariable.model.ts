import { Column, DataType, Model, Table } from "sequelize-typescript";
import { IWebhookVariable } from "../../interfaces/i.webhookVariable";
import {
  WebhookEntityType,
  WebhookVariableDataType,
} from "../../enums/webhook.enum";
import { ValidationException } from "../../exceptions/custom.exception";

@Table({
  tableName: "webhook_variables",
  timestamps: true,
  createdAt: "created_at",
  updatedAt: false,
})
export class WebhookVariableModel
  extends Model<WebhookVariableModel>
  implements IWebhookVariable
{
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  id?: number;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookEntityType)),
    allowNull: false,
  })
  entity_type!: WebhookEntityType;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  variable_key!: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  variable_path!: string;

  @Column({
    type: DataType.ENUM(...Object.values(WebhookVariableDataType)),
    allowNull: false,
  })
  data_type!: WebhookVariableDataType;

  @Column({
    type: DataType.TEXT,
  })
  description?: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  is_required?: boolean;

  @Column({
    type: DataType.STRING,
  })
  default_value?: string;

  @Column({
    type: DataType.STRING,
  })
  example_value?: string;

  @Column({
    type: DataType.DATE,
  })
  created_at?: Date;

  /**
   * Create a new webhook variable
   */
  static async createNewWebhookVariable(
    entity_type: WebhookEntityType,
    variable_key: string,
    variable_path: string,
    data_type: WebhookVariableDataType,
    description?: string,
    is_required: boolean = false,
    default_value?: string,
    example_value?: string,
  ): Promise<WebhookVariableModel> {
    // Validate required fields
    if (!entity_type || !Object.values(WebhookEntityType).includes(entity_type)) {
      throw new ValidationException(
        "Valid entity type is required",
        "entity_type",
        entity_type,
      );
    }

    if (!variable_key || variable_key.trim().length === 0) {
      throw new ValidationException(
        "Variable key is required",
        "variable_key",
        variable_key,
      );
    }

    if (!variable_path || variable_path.trim().length === 0) {
      throw new ValidationException(
        "Variable path is required",
        "variable_path",
        variable_path,
      );
    }

    if (!data_type || !Object.values(WebhookVariableDataType).includes(data_type)) {
      throw new ValidationException(
        "Valid data type is required",
        "data_type",
        data_type,
      );
    }

    // Check if variable key already exists for this entity type
    const existingVariable = await WebhookVariableModel.findOne({
      where: { entity_type, variable_key },
    });

    if (existingVariable) {
      throw new ValidationException(
        "Variable key already exists for this entity type",
        "variable_key",
        variable_key,
      );
    }

    const variable = new WebhookVariableModel();
    variable.entity_type = entity_type;
    variable.variable_key = variable_key.trim();
    variable.variable_path = variable_path.trim();
    variable.data_type = data_type;
    variable.description = description?.trim();
    variable.is_required = is_required;
    variable.default_value = default_value?.trim();
    variable.example_value = example_value?.trim();
    variable.created_at = new Date();

    return variable;
  }

  /**
   * Find variables by entity type
   */
  static async findByEntityType(
    entity_type: WebhookEntityType,
  ): Promise<WebhookVariableModel[]> {
    return await WebhookVariableModel.findAll({
      where: { entity_type },
      order: [["variable_key", "ASC"]],
    });
  }

  /**
   * Find variable by entity type and key
   */
  static async findByEntityTypeAndKey(
    entity_type: WebhookEntityType,
    variable_key: string,
  ): Promise<WebhookVariableModel | null> {
    return await WebhookVariableModel.findOne({
      where: { entity_type, variable_key },
    });
  }

  /**
   * Get required variables for an entity type
   */
  static async getRequiredVariables(
    entity_type: WebhookEntityType,
  ): Promise<WebhookVariableModel[]> {
    return await WebhookVariableModel.findAll({
      where: { entity_type, is_required: true },
      order: [["variable_key", "ASC"]],
    });
  }

  /**
   * Bulk create variables
   */
  static async bulkCreateVariables(
    variables: Array<{
      entity_type: WebhookEntityType;
      variable_key: string;
      variable_path: string;
      data_type: WebhookVariableDataType;
      description?: string;
      is_required?: boolean;
      default_value?: string;
      example_value?: string;
    }>,
  ): Promise<WebhookVariableModel[]> {
    const createdVariables: WebhookVariableModel[] = [];

    for (const varData of variables) {
      try {
        const variable = await WebhookVariableModel.createNewWebhookVariable(
          varData.entity_type,
          varData.variable_key,
          varData.variable_path,
          varData.data_type,
          varData.description,
          varData.is_required || false,
          varData.default_value,
          varData.example_value,
        );
        createdVariables.push(variable);
      } catch (error) {
        // Skip if variable already exists
        if (error instanceof ValidationException) {
          continue;
        }
        throw error;
      }
    }

    return createdVariables;
  }

  /**
   * Update variable
   */
  async updateVariable(updateData: {
    variable_path?: string;
    data_type?: WebhookVariableDataType;
    description?: string;
    is_required?: boolean;
    default_value?: string;
    example_value?: string;
  }): Promise<void> {
    if (updateData.variable_path !== undefined) {
      if (!updateData.variable_path || updateData.variable_path.trim().length === 0) {
        throw new ValidationException(
          "Variable path cannot be empty",
          "variable_path",
          updateData.variable_path,
        );
      }
      this.variable_path = updateData.variable_path.trim();
    }

    if (updateData.data_type !== undefined) {
      this.data_type = updateData.data_type;
    }

    if (updateData.description !== undefined) {
      this.description = updateData.description?.trim();
    }

    if (updateData.is_required !== undefined) {
      this.is_required = updateData.is_required;
    }

    if (updateData.default_value !== undefined) {
      this.default_value = updateData.default_value?.trim();
    }

    if (updateData.example_value !== undefined) {
      this.example_value = updateData.example_value?.trim();
    }

    await this.save();
  }

  /**
   * Convert to JSON
   */
  toJSON(): any {
    return {
      id: this.id,
      entity_type: this.entity_type,
      variable_key: this.variable_key,
      variable_path: this.variable_path,
      data_type: this.data_type,
      description: this.description,
      is_required: this.is_required,
      default_value: this.default_value,
      example_value: this.example_value,
      created_at: this.created_at,
    };
  }
}
