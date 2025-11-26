/**
 * Standard JIRA fields that can be used in webhook integrations
 * This provides a controlled list to prevent typos and ensure webhooks work correctly
 */

export interface JiraFieldOption {
  value: string;
  label: string;
  description: string;
  required: boolean;
  dataType: 'string' | 'number' | 'object' | 'array' | 'date';
  placeholder?: string;
}

export const STANDARD_JIRA_FIELDS: JiraFieldOption[] = [
  // Required fields
  {
    value: 'project.key',
    label: 'Project Key',
    description: 'JIRA project key (e.g., PROJ, VEN)',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., PROJ or {{jira.project_key}}',
  },
  {
    value: 'issuetype.name',
    label: 'Issue Type',
    description: 'Type of JIRA issue (e.g., Task, Bug, Story)',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., Task',
  },
  {
    value: 'summary',
    label: 'Summary',
    description: 'Brief summary/title of the issue',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., {{vendor.name}} or {{risk.name}}',
  },

  // Optional text fields
  {
    value: 'description',
    label: 'Description',
    description: 'Detailed description of the issue',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., {{entity.description}}',
  },

  // Priority
  {
    value: 'priority.name',
    label: 'Priority',
    description: 'Issue priority level',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., High, Medium, Low',
  },

  // User assignments
  {
    value: 'assignee.accountId',
    label: 'Assignee Account ID',
    description: 'JIRA account ID of the assignee',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., 5b10a2844c20165700ede21g',
  },
  {
    value: 'reporter.accountId',
    label: 'Reporter Account ID',
    description: 'JIRA account ID of the reporter',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., {{user.jiraAccountId}}',
  },

  // Dates
  {
    value: 'duedate',
    label: 'Due Date',
    description: 'Due date in YYYY-MM-DD format',
    required: false,
    dataType: 'date',
    placeholder: 'e.g., 2025-12-31 or {{task.dueDate}}',
  },
  {
    value: 'startdate',
    label: 'Start Date',
    description: 'Start date in YYYY-MM-DD format',
    required: false,
    dataType: 'date',
    placeholder: 'e.g., 2025-01-01',
  },

  // Labels and components
  {
    value: 'labels',
    label: 'Labels',
    description: 'Array of labels (comma-separated)',
    required: false,
    dataType: 'array',
    placeholder: 'e.g., verifywise,compliance,high-risk',
  },
  {
    value: 'components[0].name',
    label: 'Component',
    description: 'Component name',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., Security',
  },

  // Epic and parent
  {
    value: 'parent.key',
    label: 'Parent Issue Key',
    description: 'Key of the parent issue (for sub-tasks)',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., PROJ-123',
  },
  {
    value: 'customfield_10014',
    label: 'Epic Link (customfield_10014)',
    description: 'Link to an epic',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., PROJ-100',
  },

  // Story points and estimation
  {
    value: 'customfield_10016',
    label: 'Story Points (customfield_10016)',
    description: 'Story points estimation',
    required: false,
    dataType: 'number',
    placeholder: 'e.g., 5',
  },
  {
    value: 'timetracking.originalEstimate',
    label: 'Original Estimate',
    description: 'Original time estimate (e.g., 2h, 3d)',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., 4h or 2d',
  },

  // Environment and affected versions
  {
    value: 'environment',
    label: 'Environment',
    description: 'Environment description',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., Production, Staging',
  },
  {
    value: 'versions[0].name',
    label: 'Affected Version',
    description: 'Affected version name',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., v1.0.0',
  },
  {
    value: 'fixVersions[0].name',
    label: 'Fix Version',
    description: 'Fix version name',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., v1.1.0',
  },

  // Security and resolution
  {
    value: 'security.name',
    label: 'Security Level',
    description: 'Security level name',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., Internal',
  },
];

/**
 * Get required JIRA fields
 */
export const getRequiredJiraFields = (): JiraFieldOption[] => {
  return STANDARD_JIRA_FIELDS.filter(field => field.required);
};

/**
 * Get optional JIRA fields
 */
export const getOptionalJiraFields = (): JiraFieldOption[] => {
  return STANDARD_JIRA_FIELDS.filter(field => !field.required);
};

/**
 * Get JIRA field by value
 */
export const getJiraFieldByValue = (value: string): JiraFieldOption | undefined => {
  return STANDARD_JIRA_FIELDS.find(field => field.value === value);
};

/**
 * Common JIRA issue types
 */
export const JIRA_ISSUE_TYPES = [
  { value: 'Task', label: 'Task' },
  { value: 'Story', label: 'Story' },
  { value: 'Bug', label: 'Bug' },
  { value: 'Epic', label: 'Epic' },
  { value: 'Sub-task', label: 'Sub-task' },
  { value: 'Improvement', label: 'Improvement' },
  { value: 'New Feature', label: 'New Feature' },
  { value: 'Risk', label: 'Risk' },
  { value: 'Issue', label: 'Issue' },
  { value: 'Incident', label: 'Incident' },
  { value: 'Change Request', label: 'Change Request' },
  { value: 'Service Request', label: 'Service Request' },
];

/**
 * Common JIRA priority levels
 */
export const JIRA_PRIORITIES = [
  { value: 'Highest', label: 'Highest' },
  { value: 'High', label: 'High' },
  { value: 'Medium', label: 'Medium' },
  { value: 'Low', label: 'Low' },
  { value: 'Lowest', label: 'Lowest' },
];

/**
 * JIRA Entity Types
 * Different types of entities that can be created in JIRA
 */
export type JiraEntityType = 'Issue' | 'Comment' | 'Attachment';

export interface JiraEntityTypeOption {
  value: JiraEntityType;
  label: string;
  description: string;
  endpoint: string;
  requiredFields: string[];
}

export const JIRA_ENTITY_TYPES: JiraEntityTypeOption[] = [
  {
    value: 'Issue',
    label: 'Issue',
    description: 'Create a new JIRA issue (Task, Story, Bug, etc.)',
    endpoint: '/rest/api/3/issue',
    requiredFields: ['project.key', 'issuetype.name', 'summary'],
  },
  {
    value: 'Comment',
    label: 'Comment',
    description: 'Add a comment to an existing JIRA issue',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/comment',
    requiredFields: ['issueIdOrKey', 'body'],
  },
  {
    value: 'Attachment',
    label: 'Attachment',
    description: 'Attach a file to an existing JIRA issue (requires file URL)',
    endpoint: '/rest/api/3/issue/{issueIdOrKey}/attachments',
    requiredFields: ['issueIdOrKey', 'fileUrl'],
  },
];

/**
 * JIRA Comment Fields
 */
export const JIRA_COMMENT_FIELDS: JiraFieldOption[] = [
  {
    value: 'issueIdOrKey',
    label: 'Issue ID or Key',
    description: 'The ID or key of the issue to add the comment to (e.g., PROJ-123)',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., PROJ-123 or {{entity.jiraIssueKey}}',
  },
  {
    value: 'body',
    label: 'Comment Body',
    description: 'The content of the comment',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., {{comment.text}}',
  },
  {
    value: 'visibility.type',
    label: 'Visibility Type',
    description: 'Comment visibility (role or group)',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., role',
  },
  {
    value: 'visibility.value',
    label: 'Visibility Value',
    description: 'Role or group name',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., Administrators',
  },
];

/**
 * JIRA Attachment Fields
 */
export const JIRA_ATTACHMENT_FIELDS: JiraFieldOption[] = [
  {
    value: 'issueIdOrKey',
    label: 'Issue ID or Key',
    description: 'The ID or key of the issue to attach the file to (e.g., PROJ-123)',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., PROJ-123 or {{entity.jiraIssueKey}}',
  },
  {
    value: 'fileUrl',
    label: 'File URL',
    description: 'URL of the file to attach',
    required: true,
    dataType: 'string',
    placeholder: 'e.g., {{file.url}}',
  },
  {
    value: 'fileName',
    label: 'File Name',
    description: 'Name of the file',
    required: false,
    dataType: 'string',
    placeholder: 'e.g., {{file.name}}',
  },
];

/**
 * Get fields for a specific JIRA entity type
 */
export const getFieldsForJiraEntityType = (entityType: JiraEntityType): JiraFieldOption[] => {
  switch (entityType) {
    case 'Issue':
      return STANDARD_JIRA_FIELDS;
    case 'Comment':
      return JIRA_COMMENT_FIELDS;
    case 'Attachment':
      return JIRA_ATTACHMENT_FIELDS;
    default:
      return STANDARD_JIRA_FIELDS;
  }
};

/**
 * Get JIRA entity type option by value
 */
export const getJiraEntityTypeByValue = (value: JiraEntityType): JiraEntityTypeOption | undefined => {
  return JIRA_ENTITY_TYPES.find(type => type.value === value);
};
