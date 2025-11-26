import { WebhookEntityType } from "../domain.layer/enums/webhook.enum";

/**
 * JIRA Entity Types
 */
export type JiraEntityType = 'Issue' | 'Comment' | 'Attachment';

/**
 * JIRA Issue Type Mappings
 * Maps VerifyWise entity types to JIRA issue types and entity types
 */
export const JIRA_ENTITY_MAPPINGS: Record<string, {
  jiraIssueType: string;
  endpoint: string;
  description: string;
  recommendedJiraEntityType: JiraEntityType;
  supportedJiraEntityTypes: JiraEntityType[];
}> = {
  [WebhookEntityType.VENDOR]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for vendor management',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.RISK]: {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for risk tracking',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.ASSESSMENT]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for assessments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.PROJECT]: {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for projects',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.MODEL_INVENTORY]: {
    jiraIssueType: 'Story',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA stories for model inventory items',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.TASK]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.CONTROL]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for controls',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.USER]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for user onboarding',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.ORGANIZATION]: {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for organizations',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.RISK_SCENARIO]: {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for risk scenarios',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.ASSESSMENT_COMPLIANCE]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for compliance assessments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.CONTROL_CATEGORY]: {
    jiraIssueType: 'Epic',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA epics for control categories',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.VENDOR_RISK]: {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for vendor risks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.MODEL_RISK]: {
    jiraIssueType: 'Risk',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA risk issues for model risks',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.TASK_ASSIGNEE]: {
    jiraIssueType: 'Sub-task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA sub-tasks for task assignments',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.APPROVAL]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for approvals',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.AUDIT]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for audits',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.EVIDENCE]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for evidence collection',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.COMPLIANCE]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for compliance items',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.NOTIFICATION]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue',
    description: 'Create JIRA tasks for notifications',
    recommendedJiraEntityType: 'Issue',
    supportedJiraEntityTypes: ['Issue'],
  },
  [WebhookEntityType.COMMENT]: {
    jiraIssueType: 'Sub-task',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/comment',
    description: 'Add comments to existing JIRA issues',
    recommendedJiraEntityType: 'Comment',
    supportedJiraEntityTypes: ['Comment', 'Issue'],
  },
  [WebhookEntityType.FILE]: {
    jiraIssueType: 'Task',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/attachments',
    description: 'Attach files to existing JIRA issues',
    recommendedJiraEntityType: 'Attachment',
    supportedJiraEntityTypes: ['Attachment', 'Issue'],
  },
};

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
 * Generate default JIRA body template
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
    'model_inventory': 'model',
    'task': 'task',
    'control': 'control',
    'user': 'user',
    'organization': 'organization',
    'risk_scenario': 'riskScenario',
    'assessment_compliance': 'assessmentCompliance',
    'control_category': 'controlCategory',
    'vendor_risk': 'vendorRisk',
    'model_risk': 'modelRisk',
    'task_assignee': 'taskAssignee',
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
        key: projectKey || '{{jira.project_key}}',
      },
      issuetype: {
        name: mapping?.jiraIssueType || 'Task',
      },
      summary: `{{${prefix}.name}} is created`,
      description: `{{${prefix}.description}}`,
      priority: {
        name: '{{entity.priority}}',
      },
      labels: ['verifywise', `entity-${entityType.toLowerCase()}`],
    },
  };
};

/**
 * Get JIRA entity mapping for a specific entity type
 */
export const getJiraEntityMapping = (entityType: WebhookEntityType) => {
  return JIRA_ENTITY_MAPPINGS[entityType];
};

/**
 * Extract JIRA base URL from webhook URL
 */
export const extractJiraBaseUrl = (webhookUrl: string): string | null => {
  try {
    const url = new URL(webhookUrl);
    return `${url.protocol}//${url.host}`;
  } catch (e) {
    return null;
  }
};

/**
 * Extract JIRA project key from body template
 */
export const extractJiraProjectKey = (bodyTemplate: Record<string, any>): string | null => {
  try {
    const projectKey = bodyTemplate?.fields?.project?.key;
    if (projectKey && typeof projectKey === 'string' && !projectKey.includes('{{')) {
      return projectKey;
    }
    return null;
  } catch (e) {
    return null;
  }
};
