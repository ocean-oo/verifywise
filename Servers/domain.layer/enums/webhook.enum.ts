export enum WebhookPlatformType {
  JIRA = "JIRA",
  SERVICENOW = "ServiceNow",
  ASANA = "Asana",
  MONDAY = "Monday.com",
  LINEAR = "Linear",
  SLACK = "Slack",
  MICROSOFT_TEAMS = "Microsoft Teams",
  VENMINDER = "Venminder",
  PROCESSUNITY = "ProcessUnity",
  ARCHER = "Archer",
  LOGICMANAGER = "LogicManager",
  ONETRUST = "OneTrust",
  MLFLOW = "MLFlow",
  WEIGHTS_AND_BIASES = "Weights & Biases",
  NEPTUNE_AI = "Neptune.ai",
  VANTA = "Vanta",
  DRATA = "Drata",
  SECUREFRAME = "Secureframe",
  ZAPIER = "Zapier",
  MAKE = "Make.com",
  CUSTOM = "Custom",
}

export enum WebhookAuthType {
  NONE = "None",
  BASIC = "Basic",
  BEARER = "Bearer Token",
  API_KEY = "API Key",
  OAUTH2 = "OAuth 2.0",
}

export enum WebhookHttpMethod {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  DELETE = "DELETE",
}

export enum WebhookEntityType {
  USER = "User",
  ORGANIZATION = "Organization",
  PROJECT = "Project",
  RISK = "Risk",
  RISK_SCENARIO = "RiskScenario",
  ASSESSMENT = "Assessment",
  ASSESSMENT_COMPLIANCE = "AssessmentCompliance",
  CONTROL = "Control",
  CONTROL_CATEGORY = "ControlCategory",
  VENDOR = "Vendor",
  VENDOR_RISK = "VendorRisk",
  MODEL_INVENTORY = "ModelInventory",
  MODEL_RISK = "ModelRisk",
  TASK = "Task",
  TASK_ASSIGNEE = "TaskAssignee",
  APPROVAL = "Approval",
  AUDIT = "Audit",
  EVIDENCE = "Evidence",
  COMPLIANCE = "Compliance",
  NOTIFICATION = "Notification",
  COMMENT = "Comment",
  FILE = "File",
}

export enum WebhookTriggerEvent {
  CREATED = "created",
  UPDATED = "updated",
  DELETED = "deleted",
  STATUS_CHANGED = "status_changed",
  ASSIGNED = "assigned",
  UNASSIGNED = "unassigned",
  APPROVED = "approved",
  REJECTED = "rejected",
  COMMENTED = "commented",
}

export enum WebhookExecutionStatus {
  SUCCESS = "Success",
  FAILED = "Failed",
  RETRYING = "Retrying",
  PENDING = "Pending",
}

export enum WebhookVariableDataType {
  STRING = "String",
  NUMBER = "Number",
  BOOLEAN = "Boolean",
  DATE = "Date",
  OBJECT = "Object",
  ARRAY = "Array",
}
