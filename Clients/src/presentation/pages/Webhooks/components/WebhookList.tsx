import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Stack,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Alert,
} from '@mui/material';
import {
  MoreVertical,
  Pencil,
  Trash2,
  Play,
  Pause,
  BarChart2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { WebhookIntegration } from '../../../../domain/types/Webhook';
import { format } from 'date-fns';

interface WebhookListProps {
  webhooks: WebhookIntegration[];
  onEdit: (webhook: WebhookIntegration) => void;
  onDelete: (webhook: WebhookIntegration) => void;
  onToggleActive: (webhook: WebhookIntegration) => void;
  onViewLogs: (webhook: WebhookIntegration) => void;
  onTest: (webhook: WebhookIntegration) => void;
}

const WebhookList: React.FC<WebhookListProps> = ({
  webhooks,
  onEdit,
  onDelete,
  onToggleActive,
  onViewLogs,
  onTest,
}) => {
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [selectedWebhook, setSelectedWebhook] = React.useState<WebhookIntegration | null>(null);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, webhook: WebhookIntegration) => {
    setAnchorEl(event.currentTarget);
    setSelectedWebhook(webhook);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedWebhook(null);
  };

  const handleAction = (action: () => void) => {
    action();
    handleMenuClose();
  };

  const getPlatformColor = (platform: string): "primary" | "secondary" | "success" | "warning" | "error" | "info" => {
    const platformColors: Record<string, "primary" | "secondary" | "success" | "warning" | "error" | "info"> = {
      'JIRA': 'primary',
      'ServiceNow': 'info',
      'Slack': 'warning',
      'Custom': 'secondary',
      'Vanta': 'success',
      'MLFlow': 'info',
    };
    return platformColors[platform] || 'default' as any;
  };

  if (webhooks.length === 0) {
    return (
      <Alert severity="info">
        No webhooks configured yet. Click "Create Webhook" to get started.
      </Alert>
    );
  }

  return (
    <Box>
      <Stack spacing={2}>
        {webhooks.map((webhook) => (
          <Card key={webhook.id} variant="outlined">
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box flex={1}>
                  <Stack direction="row" spacing={2} alignItems="center" mb={1}>
                    <Typography variant="h6" component="div">
                      {webhook.name}
                    </Typography>
                    <Chip
                      label={webhook.platform_type}
                      color={getPlatformColor(webhook.platform_type)}
                      size="small"
                    />
                    <Chip
                      label={webhook.entity_type}
                      variant="outlined"
                      size="small"
                    />
                    {webhook.is_active ? (
                      <Chip
                        icon={<CheckCircle2 size={16} />}
                        label="Active"
                        color="success"
                        size="small"
                      />
                    ) : (
                      <Chip
                        icon={<AlertCircle size={16} />}
                        label="Inactive"
                        color="default"
                        size="small"
                      />
                    )}
                  </Stack>

                  <Typography variant="body2" color="text.secondary" mb={1}>
                    {webhook.http_method} • {webhook.auth_type}
                  </Typography>

                  <Stack direction="row" spacing={2} mt={2}>
                    <Typography variant="caption" color="text.secondary">
                      Retry: {webhook.retry_enabled ? `${webhook.max_retries} attempts` : 'Disabled'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Timeout: {webhook.timeout_seconds}s
                    </Typography>
                    {webhook.created_at && (
                      <Typography variant="caption" color="text.secondary">
                        Created: {format(new Date(webhook.created_at), 'MMM d, yyyy')}
                      </Typography>
                    )}
                  </Stack>
                </Box>

                <IconButton onClick={(e) => handleMenuOpen(e, webhook)}>
                  <MoreVertical size={20} />
                </IconButton>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Stack>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedWebhook && handleAction(() => onEdit(selectedWebhook))}>
          <ListItemIcon>
            <Pencil size={16} />
          </ListItemIcon>
          <ListItemText>Edit</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => selectedWebhook && handleAction(() => onTest(selectedWebhook))}>
          <ListItemIcon>
            <Play size={16} />
          </ListItemIcon>
          <ListItemText>Test Webhook</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => selectedWebhook && handleAction(() => onViewLogs(selectedWebhook))}>
          <ListItemIcon>
            <BarChart2 size={16} />
          </ListItemIcon>
          <ListItemText>View Logs</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => selectedWebhook && handleAction(() => onToggleActive(selectedWebhook))}>
          <ListItemIcon>
            {selectedWebhook?.is_active ? <Pause size={16} /> : <Play size={16} />}
          </ListItemIcon>
          <ListItemText>{selectedWebhook?.is_active ? 'Deactivate' : 'Activate'}</ListItemText>
        </MenuItem>

        <MenuItem onClick={() => selectedWebhook && handleAction(() => onDelete(selectedWebhook))}>
          <ListItemIcon>
            <Trash2 size={16} color="error" />
          </ListItemIcon>
          <ListItemText sx={{ color: 'error.main' }}>Delete</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default WebhookList;
