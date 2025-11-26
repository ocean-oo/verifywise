import { WebhookEntityType } from '../domain/types/Webhook';

export interface WebhookVariableConfig {
  key: string;
  dataType: 'String' | 'Number' | 'Boolean' | 'Date' | 'Object' | 'Array';
  description: string;
  required?: boolean;
  example?: string;
}

/**
 * Available webhook variables for each entity type
 * These variables can be used in webhook templates using {{variable_key}} syntax
 */
export const WEBHOOK_VARIABLES: Record<WebhookEntityType, WebhookVariableConfig[]> = {
  Vendor: [
    { key: 'vendor.id', dataType: 'Number', description: 'Vendor ID', required: true, example: '123' },
    { key: 'vendor.name', dataType: 'String', description: 'Vendor name', required: true, example: 'Acme Corp' },
    { key: 'vendor.website', dataType: 'String', description: 'Vendor website URL', example: 'https://acme.com' },
    { key: 'vendor.reviewStatus', dataType: 'String', description: 'Vendor review status', example: 'Approved' },
    { key: 'vendor.reviewResult', dataType: 'String', description: 'Vendor review result', example: 'Passed' },
    { key: 'vendor.reviewDate', dataType: 'Date', description: 'Vendor review date', example: '2025-01-15' },
    { key: 'vendor.contactName', dataType: 'String', description: 'Primary contact name', example: 'John Smith' },
    { key: 'vendor.contactEmail', dataType: 'String', description: 'Primary contact email', example: 'john@acme.com' },
    { key: 'vendor.createdAt', dataType: 'Date', description: 'Vendor creation date', example: '2025-01-01T00:00:00Z' },
    { key: 'vendor.updatedAt', dataType: 'Date', description: 'Last update date', example: '2025-01-15T00:00:00Z' },
  ],

  Risk: [
    { key: 'risk.id', dataType: 'Number', description: 'Risk ID', required: true, example: '456' },
    { key: 'risk.name', dataType: 'String', description: 'Risk name', required: true, example: 'Data Breach Risk' },
    { key: 'risk.description', dataType: 'String', description: 'Risk description', example: 'Risk of unauthorized data access' },
    { key: 'risk.severity', dataType: 'String', description: 'Risk severity level', example: 'High' },
    { key: 'risk.status', dataType: 'String', description: 'Risk status', example: 'Open' },
    { key: 'risk.likelihood', dataType: 'String', description: 'Likelihood of occurrence', example: 'Medium' },
    { key: 'risk.impact', dataType: 'String', description: 'Impact level', example: 'Critical' },
    { key: 'risk.owner', dataType: 'String', description: 'Risk owner name', example: 'Jane Doe' },
    { key: 'risk.identifiedDate', dataType: 'Date', description: 'Date risk was identified', example: '2025-01-10' },
    { key: 'risk.mitigationPlan', dataType: 'String', description: 'Mitigation plan', example: 'Implement MFA' },
  ],

  Assessment: [
    { key: 'assessment.id', dataType: 'Number', description: 'Assessment ID', required: true, example: '789' },
    { key: 'assessment.name', dataType: 'String', description: 'Assessment name', required: true, example: 'Q1 Security Assessment' },
    { key: 'assessment.description', dataType: 'String', description: 'Assessment description', example: 'Quarterly security review' },
    { key: 'assessment.status', dataType: 'String', description: 'Assessment status', example: 'In Progress' },
    { key: 'assessment.type', dataType: 'String', description: 'Assessment type', example: 'Security' },
    { key: 'assessment.dueDate', dataType: 'Date', description: 'Assessment due date', example: '2025-03-31' },
    { key: 'assessment.completionDate', dataType: 'Date', description: 'Completion date', example: '2025-03-28' },
    { key: 'assessment.assessor', dataType: 'String', description: 'Assessor name', example: 'Bob Wilson' },
    { key: 'assessment.score', dataType: 'Number', description: 'Assessment score', example: '85' },
  ],

  Project: [
    { key: 'project.id', dataType: 'Number', description: 'Project ID', required: true, example: '321' },
    { key: 'project.name', dataType: 'String', description: 'Project name', required: true, example: 'AI Model Deployment' },
    { key: 'project.description', dataType: 'String', description: 'Project description', example: 'Deploy fraud detection model' },
    { key: 'project.status', dataType: 'String', description: 'Project status', example: 'Active' },
    { key: 'project.riskClassification', dataType: 'String', description: 'Risk classification', example: 'High Risk' },
    { key: 'project.startDate', dataType: 'Date', description: 'Project start date', example: '2025-01-01' },
    { key: 'project.endDate', dataType: 'Date', description: 'Project end date', example: '2025-12-31' },
    { key: 'project.owner', dataType: 'String', description: 'Project owner', example: 'Alice Johnson' },
    { key: 'project.budget', dataType: 'Number', description: 'Project budget', example: '500000' },
  ],

  ModelInventory: [
    { key: 'model.id', dataType: 'Number', description: 'Model ID', required: true, example: '111' },
    { key: 'model.name', dataType: 'String', description: 'Model name', required: true, example: 'Fraud Detection Model' },
    { key: 'model.description', dataType: 'String', description: 'Model description', example: 'ML model for fraud detection' },
    { key: 'model.version', dataType: 'String', description: 'Model version', example: 'v1.2.3' },
    { key: 'model.status', dataType: 'String', description: 'Model status', example: 'Production' },
    { key: 'model.type', dataType: 'String', description: 'Model type', example: 'Classification' },
    { key: 'model.framework', dataType: 'String', description: 'ML framework', example: 'TensorFlow' },
    { key: 'model.accuracy', dataType: 'Number', description: 'Model accuracy', example: '95.5' },
    { key: 'model.deployedDate', dataType: 'Date', description: 'Deployment date', example: '2025-01-20' },
  ],

  Task: [
    { key: 'task.id', dataType: 'Number', description: 'Task ID', required: true, example: '999' },
    { key: 'task.title', dataType: 'String', description: 'Task title', required: true, example: 'Review vendor documentation' },
    { key: 'task.description', dataType: 'String', description: 'Task description', example: 'Review and approve vendor docs' },
    { key: 'task.status', dataType: 'String', description: 'Task status', example: 'In Progress' },
    { key: 'task.priority', dataType: 'String', description: 'Task priority', example: 'High' },
    { key: 'task.assignee', dataType: 'String', description: 'Assigned to', example: 'John Doe' },
    { key: 'task.dueDate', dataType: 'Date', description: 'Task due date', example: '2025-02-15' },
    { key: 'task.createdDate', dataType: 'Date', description: 'Creation date', example: '2025-01-10' },
    { key: 'task.completedDate', dataType: 'Date', description: 'Completion date', example: '2025-02-10' },
  ],

  Control: [
    { key: 'control.id', dataType: 'Number', description: 'Control ID', required: true, example: '555' },
    { key: 'control.name', dataType: 'String', description: 'Control name', required: true, example: 'Access Control Policy' },
    { key: 'control.description', dataType: 'String', description: 'Control description', example: 'Defines access control requirements' },
    { key: 'control.category', dataType: 'String', description: 'Control category', example: 'Technical' },
    { key: 'control.status', dataType: 'String', description: 'Control status', example: 'Implemented' },
    { key: 'control.effectiveness', dataType: 'String', description: 'Control effectiveness', example: 'Effective' },
    { key: 'control.owner', dataType: 'String', description: 'Control owner', example: 'Security Team' },
  ],

  User: [
    { key: 'user.id', dataType: 'Number', description: 'User ID', required: true, example: '42' },
    { key: 'user.email', dataType: 'String', description: 'User email address', required: true, example: 'user@example.com' },
    { key: 'user.firstName', dataType: 'String', description: 'User first name', example: 'John' },
    { key: 'user.lastName', dataType: 'String', description: 'User last name', example: 'Doe' },
    { key: 'user.fullName', dataType: 'String', description: 'Full name', example: 'John Doe' },
    { key: 'user.role', dataType: 'String', description: 'User role', example: 'Admin' },
    { key: 'user.department', dataType: 'String', description: 'Department', example: 'Security' },
    { key: 'user.createdAt', dataType: 'Date', description: 'Account creation date', example: '2025-01-01' },
  ],

  Organization: [
    { key: 'organization.id', dataType: 'Number', description: 'Organization ID', required: true, example: '1' },
    { key: 'organization.name', dataType: 'String', description: 'Organization name', required: true, example: 'Acme Inc' },
    { key: 'organization.domain', dataType: 'String', description: 'Organization domain', example: 'acme.com' },
    { key: 'organization.industry', dataType: 'String', description: 'Industry', example: 'Technology' },
    { key: 'organization.size', dataType: 'String', description: 'Organization size', example: 'Enterprise' },
  ],

  // Additional entity types with basic fields
  RiskScenario: [
    { key: 'riskScenario.id', dataType: 'Number', description: 'Risk scenario ID', required: true, example: '200' },
    { key: 'riskScenario.name', dataType: 'String', description: 'Scenario name', required: true, example: 'DDoS Attack' },
    { key: 'riskScenario.description', dataType: 'String', description: 'Scenario description', example: 'Distributed denial of service attack' },
    { key: 'riskScenario.likelihood', dataType: 'String', description: 'Likelihood', example: 'Medium' },
    { key: 'riskScenario.impact', dataType: 'String', description: 'Impact', example: 'High' },
  ],

  AssessmentCompliance: [
    { key: 'assessmentCompliance.id', dataType: 'Number', description: 'Assessment compliance ID', required: true, example: '300' },
    { key: 'assessmentCompliance.name', dataType: 'String', description: 'Compliance name', required: true, example: 'GDPR Compliance' },
    { key: 'assessmentCompliance.status', dataType: 'String', description: 'Compliance status', example: 'Compliant' },
    { key: 'assessmentCompliance.score', dataType: 'Number', description: 'Compliance score', example: '92' },
  ],

  ControlCategory: [
    { key: 'controlCategory.id', dataType: 'Number', description: 'Category ID', required: true, example: '400' },
    { key: 'controlCategory.name', dataType: 'String', description: 'Category name', required: true, example: 'Access Controls' },
    { key: 'controlCategory.description', dataType: 'String', description: 'Category description', example: 'Controls for access management' },
  ],

  VendorRisk: [
    { key: 'vendorRisk.id', dataType: 'Number', description: 'Vendor risk ID', required: true, example: '500' },
    { key: 'vendorRisk.vendorName', dataType: 'String', description: 'Vendor name', required: true, example: 'Acme Corp' },
    { key: 'vendorRisk.riskLevel', dataType: 'String', description: 'Risk level', example: 'High' },
    { key: 'vendorRisk.description', dataType: 'String', description: 'Risk description', example: 'Data breach risk' },
  ],

  ModelRisk: [
    { key: 'modelRisk.id', dataType: 'Number', description: 'Model risk ID', required: true, example: '600' },
    { key: 'modelRisk.modelName', dataType: 'String', description: 'Model name', required: true, example: 'Fraud Detection' },
    { key: 'modelRisk.riskType', dataType: 'String', description: 'Risk type', example: 'Bias' },
    { key: 'modelRisk.severity', dataType: 'String', description: 'Severity', example: 'Medium' },
  ],

  TaskAssignee: [
    { key: 'taskAssignee.id', dataType: 'Number', description: 'Assignment ID', required: true, example: '700' },
    { key: 'taskAssignee.taskTitle', dataType: 'String', description: 'Task title', required: true, example: 'Review documents' },
    { key: 'taskAssignee.assigneeName', dataType: 'String', description: 'Assignee name', example: 'John Doe' },
    { key: 'taskAssignee.assignedDate', dataType: 'Date', description: 'Assignment date', example: '2025-01-10' },
  ],

  Approval: [
    { key: 'approval.id', dataType: 'Number', description: 'Approval ID', required: true, example: '800' },
    { key: 'approval.title', dataType: 'String', description: 'Approval title', required: true, example: 'Vendor approval request' },
    { key: 'approval.status', dataType: 'String', description: 'Approval status', example: 'Pending' },
    { key: 'approval.approver', dataType: 'String', description: 'Approver name', example: 'Jane Smith' },
  ],

  Audit: [
    { key: 'audit.id', dataType: 'Number', description: 'Audit ID', required: true, example: '900' },
    { key: 'audit.name', dataType: 'String', description: 'Audit name', required: true, example: 'Annual Security Audit' },
    { key: 'audit.status', dataType: 'String', description: 'Audit status', example: 'In Progress' },
    { key: 'audit.auditor', dataType: 'String', description: 'Auditor name', example: 'External Auditors Inc' },
  ],

  Evidence: [
    { key: 'evidence.id', dataType: 'Number', description: 'Evidence ID', required: true, example: '1000' },
    { key: 'evidence.title', dataType: 'String', description: 'Evidence title', required: true, example: 'Security Certificate' },
    { key: 'evidence.type', dataType: 'String', description: 'Evidence type', example: 'Document' },
    { key: 'evidence.uploadDate', dataType: 'Date', description: 'Upload date', example: '2025-01-15' },
  ],

  Compliance: [
    { key: 'compliance.id', dataType: 'Number', description: 'Compliance ID', required: true, example: '1100' },
    { key: 'compliance.name', dataType: 'String', description: 'Compliance name', required: true, example: 'GDPR' },
    { key: 'compliance.status', dataType: 'String', description: 'Compliance status', example: 'Compliant' },
    { key: 'compliance.framework', dataType: 'String', description: 'Framework', example: 'ISO 27001' },
  ],

  Notification: [
    { key: 'notification.id', dataType: 'Number', description: 'Notification ID', required: true, example: '1200' },
    { key: 'notification.title', dataType: 'String', description: 'Notification title', required: true, example: 'New risk identified' },
    { key: 'notification.message', dataType: 'String', description: 'Notification message', example: 'A new risk has been added' },
    { key: 'notification.priority', dataType: 'String', description: 'Priority', example: 'High' },
  ],

  Comment: [
    { key: 'comment.id', dataType: 'Number', description: 'Comment ID', required: true, example: '1300' },
    { key: 'comment.text', dataType: 'String', description: 'Comment text', required: true, example: 'This looks good' },
    { key: 'comment.author', dataType: 'String', description: 'Comment author', example: 'John Doe' },
    { key: 'comment.createdAt', dataType: 'Date', description: 'Created date', example: '2025-01-10T10:30:00Z' },
  ],

  File: [
    { key: 'file.id', dataType: 'Number', description: 'File ID', required: true, example: '1400' },
    { key: 'file.name', dataType: 'String', description: 'File name', required: true, example: 'document.pdf' },
    { key: 'file.size', dataType: 'Number', description: 'File size in bytes', example: '2048576' },
    { key: 'file.type', dataType: 'String', description: 'File MIME type', example: 'application/pdf' },
    { key: 'file.uploadDate', dataType: 'Date', description: 'Upload date', example: '2025-01-15' },
  ],
};

/**
 * Get variables for a specific entity type
 */
export const getVariablesForEntityType = (entityType: WebhookEntityType): WebhookVariableConfig[] => {
  return WEBHOOK_VARIABLES[entityType] || [];
};

/**
 * Search variables across all entity types
 */
export const searchVariables = (query: string, entityType?: WebhookEntityType): WebhookVariableConfig[] => {
  const lowerQuery = query.toLowerCase();
  const variables = entityType ? WEBHOOK_VARIABLES[entityType] : Object.values(WEBHOOK_VARIABLES).flat();

  return variables.filter(
    v => v.key.toLowerCase().includes(lowerQuery) ||
         v.description.toLowerCase().includes(lowerQuery)
  );
};
