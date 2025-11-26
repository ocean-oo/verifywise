import React, { useState, useEffect } from 'react';
import {
  Stack,
  Box,
  Typography,
  IconButton,
  FormControlLabel,
  Switch,
  Tooltip,
  Alert,
} from '@mui/material';
import {
  Plus,
  Trash2,
  Code2,
  Info,
} from 'lucide-react';
import {
  WebhookIntegration,
  WebhookAuthType,
  WebhookEntityType,
  CreateWebhookRequest,
  UpdateWebhookRequest,
} from '../../../../domain/types/Webhook';
import VariableBrowser from './VariableBrowser';
import StandardModal from '../../../components/Modals/StandardModal';
import Field from '../../../components/Inputs/Field';
import Select from '../../../components/Inputs/Select';
import CustomizableButton from '../../../components/Button/CustomizableButton';
import {
  generateJiraWebhookUrl,
  generateJiraBodyTemplate,
  getJiraEntityMapping,
  JIRA_ENTITY_MAPPINGS,
} from '../../../../config/jiraEntityMappings';
import {
  STANDARD_JIRA_FIELDS,
  getJiraFieldByValue,
  JIRA_ISSUE_TYPES,
  JIRA_PRIORITIES,
  JiraEntityType,
  JIRA_ENTITY_TYPES,
  getFieldsForJiraEntityType,
  getJiraEntityTypeByValue,
} from '../../../../config/jiraFields';

interface WebhookFormProps {
  open: boolean;
  webhook?: WebhookIntegration | null;
  onClose: () => void;
  onSave: (data: CreateWebhookRequest | UpdateWebhookRequest) => Promise<void>;
}

const authTypes: WebhookAuthType[] = [
  'None', 'Basic', 'Bearer Token', 'API Key', 'OAuth 2.0',
];

// Only show entity types that have proper fields for JIRA (name + description)
// These entities have both .name and .description fields required for JIRA issues
const entityTypes: WebhookEntityType[] = [
  'Risk',         // Has: risk.name, risk.description
  'Assessment',   // Has: assessment.name, assessment.description
  'Project',      // Has: project.name, project.description
  'Control',      // Has: control.name, control.description
];

const WebhookForm: React.FC<WebhookFormProps> = ({
  open,
  webhook,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<Partial<CreateWebhookRequest>>({
    name: '',
    platform_type: 'JIRA',
    url: '',
    http_method: 'POST',
    auth_type: 'None',
    auth_config: {},
    headers: {},
    body_template: {},
    entity_type: 'Vendor',
    entity_mapping: {},
    is_active: true,
    retry_enabled: true,
    max_retries: 3,
    retry_delay_seconds: 60,
    timeout_seconds: 30,
  });

  const [headers, setHeaders] = useState<Array<{ key: string; value: string }>>([]);
  const [bodyTemplateStr, setBodyTemplateStr] = useState<string>('{}');
  const [entityMappingStr, setEntityMappingStr] = useState<string>('{}');
  const [showVariableBrowser, setShowVariableBrowser] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // JIRA-specific state
  const [jiraInstance, setJiraInstance] = useState<string>(''); // Just the instance name (e.g., "yourcompany")
  const [jiraProjectKey, setJiraProjectKey] = useState<string>('');
  const [jiraEntityType, setJiraEntityType] = useState<JiraEntityType>('Issue'); // Selected JIRA entity type
  const [jiraFieldMappings, setJiraFieldMappings] = useState<Array<{ key: string; value: string }>>([]);

  // Reset form state when modal opens/closes
  useEffect(() => {
    if (!open) {
      // Reset user-entered values but keep default JIRA field mappings
      const defaultEntityType = entityTypes[0] || 'Risk';
      const entityMapping = JIRA_ENTITY_MAPPINGS[defaultEntityType];
      const defaultJiraEntityType = entityMapping?.recommendedJiraEntityType || 'Issue';
      const defaultTemplate = generateJiraBodyTemplate(defaultEntityType, defaultJiraEntityType, '');

      // Generate default field mappings from template
      const defaultMappings: Array<{ key: string; value: string }> = [];
      if (defaultTemplate.fields) {
        Object.entries(defaultTemplate.fields).forEach(([key, value]) => {
          if (typeof value === 'string') {
            defaultMappings.push({ key, value });
          } else if (Array.isArray(value)) {
            defaultMappings.push({ key, value: value.join(',') });
          } else if (typeof value === 'object' && value !== null) {
            Object.entries(value).forEach(([subKey, subValue]) => {
              defaultMappings.push({ key: `${key}.${subKey}`, value: String(subValue) });
            });
          }
        });
      } else {
        // For non-issue templates (comment, attachment), add fields directly
        Object.entries(defaultTemplate).forEach(([key, value]) => {
          if (typeof value === 'string') {
            defaultMappings.push({ key, value });
          }
        });
      }

      setFormData({
        name: '',
        platform_type: 'JIRA',
        url: '',
        http_method: 'POST',
        auth_type: 'None',
        auth_config: {},
        headers: {},
        body_template: defaultTemplate,
        entity_type: defaultEntityType,
        entity_mapping: {},
        is_active: true,
        retry_enabled: true,
        max_retries: 3,
        retry_delay_seconds: 60,
        timeout_seconds: 30,
      });
      setHeaders([]);
      setBodyTemplateStr(JSON.stringify(defaultTemplate, null, 2));
      setEntityMappingStr('{}');
      setJiraInstance('');
      setJiraProjectKey('');
      setJiraEntityType(defaultJiraEntityType);
      setJiraFieldMappings(defaultMappings);
      setErrors({});
      setIsSubmitting(false);
    }
  }, [open]);

  useEffect(() => {
    if (webhook) {
      setFormData({
        name: webhook.name,
        platform_type: webhook.platform_type,
        url: webhook.url,
        http_method: webhook.http_method,
        auth_type: webhook.auth_type,
        auth_config: webhook.auth_config || {},
        headers: webhook.headers || {},
        body_template: webhook.body_template || {},
        entity_type: webhook.entity_type,
        entity_mapping: webhook.entity_mapping || {},
        is_active: webhook.is_active,
        retry_enabled: webhook.retry_enabled,
        max_retries: webhook.max_retries,
        retry_delay_seconds: webhook.retry_delay_seconds,
        timeout_seconds: webhook.timeout_seconds,
      });

      const headersArray = Object.entries(webhook.headers || {}).map(([key, value]) => ({
        key,
        value,
      }));
      setHeaders(headersArray);

      setBodyTemplateStr(JSON.stringify(webhook.body_template || {}, null, 2));
      setEntityMappingStr(JSON.stringify(webhook.entity_mapping || {}, null, 2));

      // Extract JIRA-specific data
      // Extract instance name from full URL (e.g., "yourcompany" from "https://yourcompany.atlassian.net/...")
      try {
        const url = new URL(webhook.url);
        const hostname = url.hostname;
        // Extract instance name (e.g., "yourcompany" from "yourcompany.atlassian.net")
        const match = hostname.match(/^([^.]+)\.atlassian\.net$/);
        if (match) {
          setJiraInstance(match[1]);
        } else {
          setJiraInstance('');
        }
      } catch (e) {
        setJiraInstance('');
      }

      // Extract project key from body template
      const projectKey = webhook.body_template?.fields?.project?.key;
      if (projectKey && !projectKey.includes('{{')) {
        setJiraProjectKey(projectKey);
      }

      // Extract field mappings from body template
      if (webhook.body_template?.fields) {
        const mappings: Array<{ key: string; value: string }> = [];
        Object.entries(webhook.body_template.fields).forEach(([key, value]) => {
          if (typeof value === 'string') {
            mappings.push({ key, value });
          } else if (Array.isArray(value)) {
            // Handle arrays (e.g., labels) by converting to comma-separated string
            mappings.push({ key, value: value.join(',') });
          } else if (typeof value === 'object' && value !== null) {
            // Handle nested objects (e.g., project.key, issuetype.name)
            Object.entries(value).forEach(([subKey, subValue]) => {
              mappings.push({ key: `${key}.${subKey}`, value: String(subValue) });
            });
          }
        });
        setJiraFieldMappings(mappings);
      }
    }
  }, [webhook]);

  // Auto-generate JIRA URL when instance, entity type, or JIRA entity type changes
  useEffect(() => {
    if (jiraInstance && formData.entity_type) {
      // Construct full JIRA base URL from instance name
      const jiraBaseUrl = `https://${jiraInstance}.atlassian.net`;
      const generatedUrl = generateJiraWebhookUrl(jiraBaseUrl, formData.entity_type, jiraEntityType);
      setFormData(prev => ({ ...prev, url: generatedUrl }));
    }
  }, [jiraInstance, formData.entity_type, jiraEntityType]);

  // Auto-generate JIRA body template when entity type, JIRA entity type, or project key changes
  useEffect(() => {
    if (formData.entity_type) {
      const template = generateJiraBodyTemplate(formData.entity_type, jiraEntityType, jiraProjectKey);
      setFormData(prev => ({ ...prev, body_template: template }));
      setBodyTemplateStr(JSON.stringify(template, null, 2));

      // Initialize field mappings from template
      const mappings: Array<{ key: string; value: string }> = [];
      if (template.fields) {
        Object.entries(template.fields).forEach(([key, value]) => {
          if (typeof value === 'string') {
            mappings.push({ key, value });
          } else if (Array.isArray(value)) {
            // Handle arrays (e.g., labels) by converting to comma-separated string
            mappings.push({ key, value: value.join(',') });
          } else if (typeof value === 'object' && value !== null) {
            // Handle nested objects (e.g., project.key, issuetype.name)
            Object.entries(value).forEach(([subKey, subValue]) => {
              mappings.push({ key: `${key}.${subKey}`, value: String(subValue) });
            });
          }
        });
      } else {
        // For non-issue templates (comment, attachment), add fields directly
        Object.entries(template).forEach(([key, value]) => {
          if (typeof value === 'string') {
            mappings.push({ key, value });
          }
        });
      }
      setJiraFieldMappings(mappings);
    }
  }, [formData.entity_type, jiraEntityType, jiraProjectKey]);

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handleAuthConfigChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      auth_config: { ...formData.auth_config, [field]: value },
    });
  };

  const handleAddHeader = () => {
    setHeaders([...headers, { key: '', value: '' }]);
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value', value: string) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const handleRemoveHeader = (index: number) => {
    const newHeaders = headers.filter((_, i) => i !== index);
    setHeaders(newHeaders);
  };

  const handleVariableInsert = (variable: string) => {
    // For JIRA, return the formatted variable for manual insertion
    return `{{${variable}}}`;
  };

  const handleJiraFieldMappingChange = (index: number, value: string) => {
    const newMappings = [...jiraFieldMappings];
    newMappings[index].value = value;
    setJiraFieldMappings(newMappings);

    // Update body template
    updateJiraBodyTemplateFromMappings(newMappings);
  };


  const updateJiraBodyTemplateFromMappings = (mappings: Array<{ key: string; value: string }>) => {
    const template: any = { fields: {} };

    mappings.forEach(({ key, value }) => {
      if (!key || !value) return;

      const parts = key.split('.');
      let current = template.fields;

      for (let i = 0; i < parts.length - 1; i++) {
        if (!current[parts[i]]) {
          current[parts[i]] = {};
        }
        current = current[parts[i]];
      }

      // Check if this field should be an array (like labels)
      const fieldConfig = getJiraFieldByValue(key);
      const finalValue = fieldConfig?.dataType === 'array' && value.includes(',')
        ? value.split(',').map(v => v.trim())
        : value;

      current[parts[parts.length - 1]] = finalValue;
    });

    setFormData(prev => ({ ...prev, body_template: template }));
    setBodyTemplateStr(JSON.stringify(template, null, 2));
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Name is required';
    }

    // JIRA validation
    if (!jiraInstance?.trim()) {
      newErrors.jiraInstance = 'JIRA instance name is required';
    } else {
      // Validate instance name (alphanumeric, hyphens allowed)
      const instancePattern = /^[a-zA-Z0-9][a-zA-Z0-9-]*[a-zA-Z0-9]$/;
      if (!instancePattern.test(jiraInstance)) {
        newErrors.jiraInstance = 'Invalid instance name. Use only letters, numbers, and hyphens.';
      }
    }

    if (jiraEntityType === 'Issue' && !jiraProjectKey?.trim()) {
      newErrors.jiraProjectKey = 'JIRA project key is required';
    }

    // Validate JIRA field mappings
    if (jiraFieldMappings.length === 0) {
      newErrors.jiraFields = 'At least one field mapping is required';
    } else {
      // Check if all mappings have both key and value
      const invalidMappings = jiraFieldMappings.filter(m => !m.key.trim() || !m.value.trim());
      if (invalidMappings.length > 0) {
        newErrors.jiraFields = 'All field mappings must have both field and value';
      }

      // Check required JIRA fields based on JIRA entity type
      const entityTypeConfig = getJiraEntityTypeByValue(jiraEntityType);
      const requiredFields = entityTypeConfig?.requiredFields || [];
      const mappedFields = jiraFieldMappings.map(m => m.key);
      const missingRequired = requiredFields.filter(field => !mappedFields.includes(field));

      if (missingRequired.length > 0) {
        const fieldLabels = missingRequired.map(field => {
          const fieldConfig = getJiraFieldByValue(field);
          return fieldConfig?.label || field;
        });
        newErrors.jiraFields = `Missing required fields: ${fieldLabels.join(', ')}`;
      }
    }

    try {
      JSON.parse(entityMappingStr);
    } catch {
      newErrors.entity_mapping = 'Invalid JSON format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const headersObj = headers.reduce((acc, { key, value }) => {
        if (key && value) acc[key] = value;
        return acc;
      }, {} as Record<string, string>);

      const data: CreateWebhookRequest | UpdateWebhookRequest = {
        ...formData,
        headers: headersObj,
        body_template: JSON.parse(bodyTemplateStr),
        entity_mapping: JSON.parse(entityMappingStr),
      } as CreateWebhookRequest;

      await onSave(data);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <StandardModal
        isOpen={open}
        onClose={onClose}
        title={webhook ? 'Edit Webhook Integration' : 'Create New Webhook Integration'}
        description="Configure webhook settings to send real-time data to external systems"
        onSubmit={handleSave}
        submitButtonText={webhook ? 'Update Webhook' : 'Create Webhook'}
        isSubmitting={isSubmitting}
        maxWidth="1000px"
      >
        <Stack spacing={6}>
          {/* Basic Information */}
          <Stack spacing={3}>
            <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
              Basic Information
            </Typography>

            <Stack direction="row" spacing={3}>
              <Field
                label="Webhook Name"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                error={errors.name}
                isRequired
                sx={{ flex: 1 }}
              />
              <Select
                id="entity-type-select"
                label="Entity Type"
                value={formData.entity_type || ''}
                items={entityTypes.map(e => ({ _id: e, name: e }))}
                onChange={(e) => handleChange('entity_type', e.target.value)}
                isRequired
                sx={{ flex: 1 }}
              />
            </Stack>
          </Stack>

          {/* JIRA Entity Type Selection */}
          <Stack spacing={3}>
            <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
              JIRA Entity Type
            </Typography>

            <Select
              id="jira-entity-type-select"
              label="JIRA Entity to Create"
              value={jiraEntityType}
              items={
                formData.entity_type && JIRA_ENTITY_MAPPINGS[formData.entity_type]
                  ? JIRA_ENTITY_MAPPINGS[formData.entity_type].supportedJiraEntityTypes.map(type => {
                      const entityTypeConfig = getJiraEntityTypeByValue(type);
                      return { _id: type, name: entityTypeConfig?.label || type };
                    })
                  : JIRA_ENTITY_TYPES.map(type => ({ _id: type.value, name: type.label }))
              }
              onChange={(e) => setJiraEntityType(e.target.value as JiraEntityType)}
              isRequired
              helperText={getJiraEntityTypeByValue(jiraEntityType)?.description}
            />

            <Alert severity="info">
              {getJiraEntityMapping(formData.entity_type!)?.description || 'Configure JIRA integration'}
            </Alert>
          </Stack>

          {/* JIRA Configuration */}
          <Stack spacing={3}>
            <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
              JIRA Configuration
            </Typography>

            <Field
              label="JIRA Instance"
              value={jiraInstance}
              onChange={(e) => setJiraInstance(e.target.value.toLowerCase())}
              error={errors.jiraInstance}
              placeholder="yourcompany"
              helperText="Your JIRA instance name (e.g., 'yourcompany' for yourcompany.atlassian.net)"
              isRequired
            />

            {jiraEntityType === 'Issue' && (
              <Field
                label="JIRA Project Key"
                value={jiraProjectKey}
                onChange={(e) => setJiraProjectKey(e.target.value)}
                error={errors.jiraProjectKey}
                placeholder="PROJ"
                helperText="The project key where issues will be created"
                isRequired
              />
            )}

            <Field
              label="Webhook URL (Auto-generated)"
              value={formData.url}
              disabled
              helperText="This URL is automatically generated based on your JIRA base URL and entity type"
              InputProps={{
                endAdornment: (
                  <Tooltip title="URL is auto-generated and cannot be edited">
                    <Info size={16} style={{ color: '#666' }} />
                  </Tooltip>
                ),
              }}
            />

            <Select
              id="auth-type-select"
              label="Authentication"
              value={formData.auth_type || ''}
              items={authTypes.map(a => ({ _id: a, name: a }))}
              onChange={(e) => handleChange('auth_type', e.target.value)}
              isRequired
            />
          </Stack>

          {/* Authentication Configuration */}
          {formData.auth_type === 'Basic' && (
            <Stack spacing={3}>
              <Stack direction="row" spacing={3}>
                <Field
                  label="Username"
                  value={formData.auth_config?.username || ''}
                  onChange={(e) => handleAuthConfigChange('username', e.target.value)}
                  sx={{ flex: 1 }}
                />
                <Field
                  type="password"
                  label="Password"
                  value={formData.auth_config?.password || ''}
                  onChange={(e) => handleAuthConfigChange('password', e.target.value)}
                  sx={{ flex: 1 }}
                />
              </Stack>
            </Stack>
          )}

          {formData.auth_type === 'Bearer Token' && (
            <Field
              type="password"
              label="Bearer Token"
              value={formData.auth_config?.token || ''}
              onChange={(e) => handleAuthConfigChange('token', e.target.value)}
            />
          )}

          {formData.auth_type === 'API Key' && (
            <Stack direction="row" spacing={3}>
              <Field
                label="Header Name"
                value={formData.auth_config?.key || ''}
                onChange={(e) => handleAuthConfigChange('key', e.target.value)}
                placeholder="X-API-Key"
                sx={{ flex: 1 }}
              />
              <Field
                type="password"
                label="API Key Value"
                value={formData.auth_config?.value || ''}
                onChange={(e) => handleAuthConfigChange('value', e.target.value)}
                sx={{ flex: 1 }}
              />
            </Stack>
          )}

          {/* Headers */}
          <Stack spacing={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
                Custom Headers
              </Typography>
              <CustomizableButton
                startIcon={<Plus size={16} />}
                size="small"
                onClick={handleAddHeader}
                variant="text"
              >
                Add Header
              </CustomizableButton>
            </Box>
            {headers.map((header, index) => (
              <Box key={index} display="flex" gap={2} alignItems="center">
                <Field
                  placeholder="Header Name"
                  value={header.key}
                  onChange={(e) => handleHeaderChange(index, 'key', e.target.value)}
                  sx={{ flex: 1 }}
                />
                <Field
                  placeholder="Header Value"
                  value={header.value}
                  onChange={(e) => handleHeaderChange(index, 'value', e.target.value)}
                  sx={{ flex: 1 }}
                />
                <IconButton size="small" onClick={() => handleRemoveHeader(index)}>
                  <Trash2 size={16} />
                </IconButton>
              </Box>
            ))}
          </Stack>

          {/* JIRA Field Mappings */}
          <Stack spacing={2}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
                JIRA Field Mappings
              </Typography>
              <Box display="flex" gap={1}>
                <CustomizableButton
                  startIcon={<Code2 size={16} />}
                  size="small"
                  onClick={() => setShowVariableBrowser(true)}
                  variant="text"
                >
                  Browse Variables
                </CustomizableButton>
                <CustomizableButton
                  startIcon={<Plus size={16} />}
                  size="small"
                  onClick={() => setJiraFieldMappings([...jiraFieldMappings, { key: '', value: '' }])}
                  variant="text"
                >
                  Add Field
                </CustomizableButton>
              </Box>
            </Box>

            <Typography variant="body2" sx={{ fontSize: '12px', color: '#666', mb: 1 }}>
              Map JIRA fields to VerifyWise variables. Key is the JIRA field path (e.g., "summary", "project.key"), Value uses {`{{variable_name}}`} syntax.
            </Typography>

            {errors.jiraFields && (
              <Alert severity="error">
                {errors.jiraFields}
              </Alert>
            )}

            <Stack spacing={2}>
              {jiraFieldMappings.map((mapping, index) => {
                const availableFields = getFieldsForJiraEntityType(jiraEntityType);
                const selectedField = availableFields.find(f => f.value === mapping.key);

                return (
                  <Box key={index} display="flex" gap={2} alignItems="flex-start">
                    <Box sx={{ flex: 1 }}>
                      <Select
                        id={`jira-field-${index}`}
                        label={index === 0 ? "JIRA Field" : ""}
                        value={mapping.key || ''}
                        items={availableFields.map(field => ({
                          _id: field.value,
                          name: `${field.label}${field.required ? ' *' : ''}`,
                        }))}
                        onChange={(e) => {
                          const newMappings = [...jiraFieldMappings];
                          newMappings[index].key = e.target.value as string;
                          setJiraFieldMappings(newMappings);
                          updateJiraBodyTemplateFromMappings(newMappings);
                        }}
                        isRequired={index === 0}
                      />
                      {selectedField && (
                        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: 'text.secondary', fontSize: '11px' }}>
                          {selectedField.description}
                        </Typography>
                      )}
                    </Box>
                    {/* Conditionally render dropdown for specific fields */}
                    {mapping.key === 'issuetype.name' ? (
                      <Box sx={{ flex: 1 }}>
                        <Select
                          id={`jira-value-${index}`}
                          label={index === 0 ? "Value" : ""}
                          value={mapping.value || ''}
                          items={JIRA_ISSUE_TYPES.map(type => ({
                            _id: type.value,
                            name: type.label,
                          }))}
                          onChange={(e) => handleJiraFieldMappingChange(index, e.target.value as string)}
                          isRequired={selectedField?.required}
                          sx={{
                            '& .MuiOutlinedInput-input': {
                              padding: '16.5px 14px',
                            }
                          }}
                        />
                      </Box>
                    ) : mapping.key === 'priority.name' ? (
                      <Box sx={{ flex: 1 }}>
                        <Select
                          id={`jira-value-${index}`}
                          label={index === 0 ? "Value" : ""}
                          value={mapping.value || ''}
                          items={JIRA_PRIORITIES.map(priority => ({
                            _id: priority.value,
                            name: priority.label,
                          }))}
                          onChange={(e) => handleJiraFieldMappingChange(index, e.target.value as string)}
                          isRequired={selectedField?.required}
                          sx={{
                            '& .MuiOutlinedInput-input': {
                              padding: '16.5px 14px',
                            }
                          }}
                        />
                      </Box>
                    ) : (
                      <Field
                        label={index === 0 ? "Value" : ""}
                        placeholder={selectedField?.placeholder || "Value (e.g., {{entity.name}})"}
                        value={mapping.value}
                        onChange={(e) => handleJiraFieldMappingChange(index, e.target.value)}
                        sx={{ flex: 1 }}
                        isRequired={selectedField?.required}
                      />
                    )}
                    <IconButton
                      size="small"
                      onClick={() => {
                        const newMappings = jiraFieldMappings.filter((_, i) => i !== index);
                        setJiraFieldMappings(newMappings);
                        updateJiraBodyTemplateFromMappings(newMappings);
                      }}
                      sx={{ mt: index === 0 ? '20px' : '4px' }}
                    >
                      <Trash2 size={16} />
                    </IconButton>
                  </Box>
                );
              })}
            </Stack>

            {jiraFieldMappings.length === 0 && (
              <Alert severity="info">
                Click "Add Field" to start mapping JIRA fields. <strong>Required fields:</strong>{' '}
                {getJiraEntityTypeByValue(jiraEntityType)?.requiredFields.map(field => {
                  const fieldConfig = getFieldsForJiraEntityType(jiraEntityType).find(f => f.value === field);
                  return fieldConfig?.label || field;
                }).join(', ')}
              </Alert>
            )}

            {/* Preview of generated body template */}
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 600, mb: 1 }}>
                Generated Request Body Preview:
              </Typography>
              <Box
                component="pre"
                sx={{
                  p: 2,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 1,
                  overflow: 'auto',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  maxHeight: '200px',
                }}
              >
                {bodyTemplateStr}
              </Box>
            </Box>
          </Stack>

          {/* Retry & Timeout Configuration */}
          <Stack spacing={3}>
            <Typography variant="subtitle2" sx={{ fontSize: '13px', fontWeight: 600 }}>
              Retry & Timeout Configuration
            </Typography>

            <FormControlLabel
              control={
                <Switch
                  checked={formData.retry_enabled}
                  onChange={(e) => handleChange('retry_enabled', e.target.checked)}
                />
              }
              label="Enable Automatic Retry"
            />

            {formData.retry_enabled && (
              <Stack direction="row" spacing={3}>
                <Field
                  type="number"
                  label="Max Retries"
                  value={formData.max_retries?.toString()}
                  onChange={(e) => handleChange('max_retries', parseInt(e.target.value))}
                  InputProps={{ inputProps: { min: 0, max: 10 } }}
                  sx={{ flex: 1 }}
                />
                <Field
                  type="number"
                  label="Retry Delay (seconds)"
                  value={formData.retry_delay_seconds?.toString()}
                  onChange={(e) => handleChange('retry_delay_seconds', parseInt(e.target.value))}
                  InputProps={{ inputProps: { min: 10 } }}
                  sx={{ flex: 1 }}
                />
              </Stack>
            )}

            <Stack direction="row" spacing={3}>
              <Field
                type="number"
                label="Timeout (seconds)"
                value={formData.timeout_seconds?.toString()}
                onChange={(e) => handleChange('timeout_seconds', parseInt(e.target.value))}
                InputProps={{ inputProps: { min: 5, max: 300 } }}
                sx={{ flex: 1 }}
              />
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.is_active}
                      onChange={(e) => handleChange('is_active', e.target.checked)}
                    />
                  }
                  label="Active"
                />
              </Box>
            </Stack>
          </Stack>
        </Stack>
      </StandardModal>

      <VariableBrowser
        open={showVariableBrowser}
        entityType={formData.entity_type!}
        onClose={() => setShowVariableBrowser(false)}
        onVariableSelect={handleVariableInsert}
      />
    </>
  );
};

export default WebhookForm;
