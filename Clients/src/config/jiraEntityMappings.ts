import { WebhookEntityType } from '../domain/types/Webhook';
import { JiraEntityType } from './jiraFields';

/**
 * JIRA Issue Type Mappings
 * Maps VerifyWise entity types to JIRA issue types and entity types
 */
export const JIRA_ENTITY_MAPPINGS: Record<WebhookEntityType, {
  jiraIssueType: string;
  jiraProjectKey?: string;
  endpoint: string;
  description: string;
  recommendedJiraEntityType: JiraEntityType;
  supportedJiraEntityTypes: JiraEntityType[];
}> = {
  'Vendor': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for vendor management',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Risk': {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for risk tracking',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Assessment': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for assessments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Project': {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for projects',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'ModelInventory': {
    jiraIssueType: 'Story',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA stories for model inventory items',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Task': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Control': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for controls',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'User': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for user onboarding',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Organization': {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for organizations',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'RiskScenario': {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for risk scenarios',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'AssessmentCompliance': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for compliance assessments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'ControlCategory': {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for control categories',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'VendorRisk': {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for vendor risks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'ModelRisk': {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for model risks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'TaskAssignee': {
    jiraIssueType: 'Sub-task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA sub-tasks for task assignments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Approval': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for approvals',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Audit': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for audits',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Evidence': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for evidence collection',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Compliance': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for compliance items',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Notification': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for notifications',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  'Comment': {
    jiraIssueType: 'Sub-task',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/comment',
    description: 'Add comments to existing JIRA issues',
    recommendedJiraEntityType: 'Comment',
    supportedJiraEntityTypes: ['Comment', 'Issue'],
  },
  'File': {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/attachments',
    description: 'Attach files to existing JIRA issues',
    recommendedJiraEntityType: 'Attachment',
    supportedJiraEntityTypes: ['Attachment', 'Issue'],
  },
};

/**
 * JIRA Field Mappings
 * Standard JIRA fields that can be mapped to VerifyWise variables
 */
export interface JiraFieldMapping {
  key: string;
  label: string;
  description: string;
  required: boolean;
  type: 'string' | 'number' | 'object' | 'array';
  defaultValue?: any;
}

export const JIRA_STANDARD_FIELDS: JiraFieldMapping[] = [
  {
    key: 'project.key',
    label: 'Project Key',
    description: 'JIRA project key (e.g., PROJ)',
    required: true,
    type: 'string',
  },
  {
    key: 'issuetype.name',
    label: 'Issue Type',
    description: 'JIRA issue type (auto-filled based on entity)',
    required: true,
    type: 'string',
  },
  {
    key: 'summary',
    label: 'Summary',
    description: 'Issue summary/title',
    required: true,
    type: 'string',
  },
  {
    key: 'description',
    label: 'Description',
    description: 'Detailed description of the issue',
    required: false,
    type: 'string',
  },
  {
    key: 'priority.name',
    label: 'Priority',
    description: 'Issue priority (e.g., High, Medium, Low)',
    required: false,
    type: 'string',
  },
  {
    key: 'assignee.accountId',
    label: 'Assignee Account ID',
    description: 'JIRA user account ID to assign the issue to',
    required: false,
    type: 'string',
  },
  {
    key: 'reporter.accountId',
    label: 'Reporter Account ID',
    description: 'JIRA user account ID of the reporter',
    required: false,
    type: 'string',
  },
  {
    key: 'labels',
    label: 'Labels',
    description: 'Array of labels to apply to the issue',
    required: false,
    type: 'array',
  },
  {
    key: 'components',
    label: 'Components',
    description: 'Array of component objects',
    required: false,
    type: 'array',
  },
  {
    key: 'duedate',
    label: 'Due Date',
    description: 'Due date in YYYY-MM-DD format',
    required: false,
    type: 'string',
  },
];

/**
 * Generate JIRA webhook URL
 */
export const generateJiraWebhookUrl = (
  jiraBaseUrl: string,
  entityType: WebhookEntityType,
  jiraEntityType?: JiraEntityType,
): string => {
  const mapping = JIRA_ENTITY_MAPPINGS[entityType];
  if (!mapping) {
    return `${jiraBaseUrl}/rest/api/3/issue`;
  }

  // Remove trailing slash from base URL
  const cleanBaseUrl = jiraBaseUrl.replace(/\/$/, '');

  // Use the JIRA entity type to determine the endpoint
  let endpoint = mapping.endpoint;

  if (jiraEntityType) {
    if (jiraEntityType === 'Comment') {
      endpoint = '/rest/api/3/issue/{issueIdOrKey}/comment';
    } else if (jiraEntityType === 'Attachment') {
      endpoint = '/rest/api/3/issue/{issueIdOrKey}/attachments';
    } else {
      endpoint = '/rest/api/3/issue';
    }
  }

  return `${cleanBaseUrl}${endpoint}`;
};

/**
 * Generate default JIRA body template with entity-specific variables
 */
export const generateJiraBodyTemplate = (
  entityType: WebhookEntityType,
  jiraEntityType: JiraEntityType,
  projectKey?: string,
): Record<string, any> => {
  const mapping = JIRA_ENTITY_MAPPINGS[entityType];

  // Map entity types to their variable prefixes
  const variablePrefixMap: Record<string, string> = {
    'vendor': 'vendor',
    'risk': 'risk',
    'assessment': 'assessment',
    'project': 'project',
    'modelinventory': 'model',
    'task': 'task',
    'control': 'control',
    'user': 'user',
    'organization': 'organization',
    'riskscenario': 'riskScenario',
    'assessmentcompliance': 'assessmentCompliance',
    'controlcategory': 'controlCategory',
    'vendorrisk': 'vendorRisk',
    'modelrisk': 'modelRisk',
    'taskassignee': 'taskAssignee',
    'approval': 'approval',
    'audit': 'audit',
    'evidence': 'evidence',
    'compliance': 'compliance',
    'notification': 'notification',
    'comment': 'comment',
    'file': 'file',
  };

  const prefix = variablePrefixMap[entityType.toLowerCase()] || entityType.toLowerCase();

  // Generate template based on JIRA entity type
  if (jiraEntityType === 'Comment') {
    return {
      body: `{{${prefix}.text || ${prefix}.content || ${prefix}.description}}`,
    };
  }

  if (jiraEntityType === 'Attachment') {
    return {
      fileUrl: `{{${prefix}.url}}`,
      fileName: `{{${prefix}.name}}`,
    };
  }

  // Default to Issue template
  return {
    fields: {
      project: {
        key: projectKey || '',
      },
      issuetype: {
        name: mapping?.jiraIssueType || 'Task',
      },
      summary: `{{${prefix}.name}} is created`,
      description: `{{${prefix}.description}}`,
    },
  };
};

/**
 * Get JIRA entity mapping for a specific entity type
 */
export const getJiraEntityMapping = (entityType: WebhookEntityType) => {
  return JIRA_ENTITY_MAPPINGS[entityType];
};
