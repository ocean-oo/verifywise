import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  Stack,
  Tabs,
  Tab,
  CircularProgress,
  useTheme,
} from '@mui/material';
import { Plus, Search, Webhook } from 'lucide-react';
import PageBreadcrumbs from '../../components/Breadcrumbs/PageBreadcrumbs';
import Button from '../../components/Button';
import Alert from '../../components/Alert';
import WebhookList from './components/WebhookList';
import WebhookForm from './components/WebhookForm';
import ExecutionLogsDialog from './components/ExecutionLogsDialog';
import TestWebhookDialog from './components/TestWebhookDialog';
import {
  WebhookIntegration,
  WebhookEntityType,
  CreateWebhookRequest,
  UpdateWebhookRequest,
} from '../../../domain/types/Webhook';
import { webhookService } from '../../../infrastructure/api/webhookService';

const WebhooksPage: React.FC = () => {
  const theme = useTheme();
  const [webhooks, setWebhooks] = useState<WebhookIntegration[]>([]);
  const [filteredWebhooks, setFilteredWebhooks] = useState<WebhookIntegration[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'all' | WebhookEntityType>('all');
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<WebhookIntegration | null>(null);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [logsWebhook, setLogsWebhook] = useState<WebhookIntegration | null>(null);
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testWebhook, setTestWebhook] = useState<WebhookIntegration | null>(null);
  const [toast, setToast] = useState<{
    visible: boolean;
    message: string;
    variant: 'success' | 'error' | 'info' | 'warning';
  }>({
    visible: false,
    message: '',
    variant: 'info',
  });

  useEffect(() => {
    fetchWebhooks();
  }, []);

  useEffect(() => {
    filterWebhooks();
  }, [webhooks, searchQuery, selectedTab]);

  const fetchWebhooks = async () => {
    setLoading(true);
    try {
      const data = await webhookService.getAllWebhooks();
      setWebhooks(data);
    } catch (error: any) {
      showToast(error.message || 'Failed to fetch webhooks', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filterWebhooks = () => {
    let filtered = [...webhooks];

    // Filter by entity type
    if (selectedTab !== 'all') {
      filtered = filtered.filter((w) => w.entity_type === selectedTab);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(
        (w) =>
          w.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.platform_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.entity_type.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredWebhooks(filtered);
  };

  const showToast = (message: string, variant: 'success' | 'error' | 'info' | 'warning') => {
    setToast({ visible: true, message, variant });
  };

  const handleCreateWebhook = () => {
    setSelectedWebhook(null);
    setFormOpen(true);
  };

  const handleEditWebhook = (webhook: WebhookIntegration) => {
    setSelectedWebhook(webhook);
    setFormOpen(true);
  };

  const handleDeleteWebhook = async (webhook: WebhookIntegration) => {
    if (!window.confirm(`Are you sure you want to delete "${webhook.name}"?`)) {
      return;
    }

    try {
      await webhookService.deleteWebhook(webhook.id!);
      showToast('Webhook deleted successfully', 'success');
      fetchWebhooks();
    } catch (error: any) {
      showToast(error.message || 'Failed to delete webhook', 'error');
    }
  };

  const handleToggleActive = async (webhook: WebhookIntegration) => {
    try {
      if (webhook.is_active) {
        await webhookService.deactivateWebhook(webhook.id!);
        showToast('Webhook deactivated', 'success');
      } else {
        await webhookService.activateWebhook(webhook.id!);
        showToast('Webhook activated', 'success');
      }
      fetchWebhooks();
    } catch (error: any) {
      showToast(error.message || 'Failed to toggle webhook status', 'error');
    }
  };

  const handleSaveWebhook = async (data: CreateWebhookRequest | UpdateWebhookRequest) => {
    try {
      if (selectedWebhook) {
        await webhookService.updateWebhook(selectedWebhook.id!, data);
        showToast('Webhook updated successfully', 'success');
      } else {
        await webhookService.createWebhook(data as CreateWebhookRequest);
        showToast('Webhook created successfully', 'success');
      }
      setFormOpen(false);
      fetchWebhooks();
    } catch (error: any) {
      showToast(error.message || 'Failed to save webhook', 'error');
    }
  };

  const handleViewLogs = (webhook: WebhookIntegration) => {
    setLogsWebhook(webhook);
    setLogsDialogOpen(true);
  };

  const handleTestWebhook = (webhook: WebhookIntegration) => {
    setTestWebhook(webhook);
    setTestDialogOpen(true);
  };

  const handleCloseToast = () => {
    setToast({ ...toast, visible: false });
  };

  // Get unique entity types from webhooks for tabs
  const entityTypes = Array.from(new Set(webhooks.map((w) => w.entity_type)));

  return (
    <Stack className="vwhome" gap={theme.spacing(4)}>
      <PageBreadcrumbs />

      <Box>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={theme.spacing(6)}>
          <Box>
            <Stack direction="row" alignItems="center" gap={theme.spacing(2)}>
              <Webhook size={28} color={theme.palette.primary.main} />
              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontWeight: 600,
                  fontSize: '15px',
                  color: theme.palette.text.primary,
                }}
              >
                Webhook Integrations
              </Typography>
            </Stack>
            <Typography
              variant="body1"
              sx={{
                fontSize: '13px',
                color: theme.palette.text.secondary,
                mt: theme.spacing(2),
              }}
            >
              Configure webhooks to sync data with external systems
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={handleCreateWebhook}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: theme.spacing(2),
              textTransform: 'none',
              fontSize: '13px',
            }}
          >
            <Plus size={16} />
            Create Webhook
          </Button>
        </Stack>

        {/* Search and Filters */}
        <Stack direction="row" spacing={theme.spacing(4)} mb={theme.spacing(6)}>
          <TextField
            placeholder="Search webhooks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              minWidth: 300,
              '& .MuiOutlinedInput-root': {
                fontSize: '13px',
                backgroundColor: theme.palette.background.paper,
                '& fieldset': {
                  borderColor: theme.palette.divider,
                },
                '&:hover fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search size={18} color={theme.palette.text.secondary} />
                </InputAdornment>
              ),
            }}
          />
        </Stack>

        {/* Entity Type Tabs */}
        <Tabs
          value={selectedTab}
          onChange={(_, newValue) => setSelectedTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            mb: theme.spacing(6),
            '& .MuiTab-root': {
              textTransform: 'none',
              fontSize: '13px',
              color: theme.palette.text.secondary,
              '&.Mui-selected': {
                color: theme.palette.primary.main,
              },
            },
            '& .MuiTabs-indicator': {
              backgroundColor: theme.palette.primary.main,
            },
          }}
        >
          <Tab label="All" value="all" />
          {entityTypes.map((entityType) => (
            <Tab key={entityType} label={entityType} value={entityType} />
          ))}
        </Tabs>

        {/* Webhook List */}
        {loading ? (
          <Box display="flex" justifyContent="center" p={theme.spacing(8)}>
            <CircularProgress sx={{ color: theme.palette.primary.main }} />
          </Box>
        ) : filteredWebhooks.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: theme.spacing(16),
              px: theme.spacing(4),
            }}
          >
            <Webhook size={48} color={theme.palette.text.disabled} style={{ marginBottom: theme.spacing(4) }} />
            <Typography
              variant="h6"
              sx={{
                fontSize: '14px',
                fontWeight: 500,
                color: theme.palette.text.secondary,
                mb: theme.spacing(2),
              }}
            >
              No webhooks found
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontSize: '13px',
                color: theme.palette.text.secondary,
                mb: theme.spacing(4),
              }}
            >
              {searchQuery || selectedTab !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Create your first webhook to get started'}
            </Typography>
            {!searchQuery && selectedTab === 'all' && (
              <Button variant="contained" onClick={handleCreateWebhook}>
                <Plus size={16} style={{ marginRight: theme.spacing(2) }} />
                Create Webhook
              </Button>
            )}
          </Box>
        ) : (
          <WebhookList
            webhooks={filteredWebhooks}
            onEdit={handleEditWebhook}
            onDelete={handleDeleteWebhook}
            onToggleActive={handleToggleActive}
            onViewLogs={handleViewLogs}
            onTest={handleTestWebhook}
          />
        )}
      </Box>

      {/* Create/Edit Dialog */}
      <WebhookForm
        open={formOpen}
        webhook={selectedWebhook}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveWebhook}
      />

      {/* Execution Logs Dialog */}
      {logsWebhook && (
        <ExecutionLogsDialog
          open={logsDialogOpen}
          webhookId={logsWebhook.id!}
          webhookName={logsWebhook.name}
          onClose={() => setLogsDialogOpen(false)}
        />
      )}

      {/* Test Webhook Dialog */}
      <TestWebhookDialog
        open={testDialogOpen}
        webhook={testWebhook}
        onClose={() => setTestDialogOpen(false)}
      />

      {/* Toast Notifications */}
      {toast.visible && (
        <Alert
          variant={toast.variant}
          body={toast.message}
          isToast={true}
          onClick={handleCloseToast}
        />
      )}
    </Stack>
  );
};

export default WebhooksPage;
