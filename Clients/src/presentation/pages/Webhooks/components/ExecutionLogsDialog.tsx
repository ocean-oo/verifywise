import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Chip,
  Stack,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Alert,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  WebhookExecutionLog,
  WebhookExecutionStatus,
  WebhookExecutionStats,
} from '../../../../domain/types/Webhook';
import { webhookService } from '../../../../infrastructure/api/webhookService';

interface ExecutionLogsDialogProps {
  open: boolean;
  webhookId: number;
  webhookName: string;
  onClose: () => void;
}

const ExecutionLogsDialog: React.FC<ExecutionLogsDialogProps> = ({
  open,
  webhookId,
  webhookName,
  onClose,
}) => {
  const [logs, setLogs] = useState<WebhookExecutionLog[]>([]);
  const [stats, setStats] = useState<WebhookExecutionStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<WebhookExecutionStatus | 'All'>('All');

  useEffect(() => {
    if (open) {
      fetchLogs();
      fetchStats();
    }
  }, [open, webhookId]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await webhookService.getWebhookLogs(webhookId);
      setLogs(data);
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await webhookService.getWebhookStats(webhookId);
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const getStatusIcon = (status: WebhookExecutionStatus) => {
    switch (status) {
      case 'Success':
        return <CheckCircle2 size={20} color="green" />;
      case 'Failed':
        return <AlertCircle size={20} color="red" />;
      case 'Retrying':
        return <Clock size={20} color="orange" />;
      case 'Pending':
        return <Loader size={20} color="blue" />;
    }
  };

  const getStatusColor = (status: WebhookExecutionStatus): "success" | "error" | "warning" | "info" => {
    switch (status) {
      case 'Success':
        return 'success';
      case 'Failed':
        return 'error';
      case 'Retrying':
        return 'warning';
      case 'Pending':
        return 'info';
    }
  };

  const filteredLogs = filter === 'All'
    ? logs
    : logs.filter((log) => log.execution_status === filter);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        Execution Logs - {webhookName}
      </DialogTitle>
      <DialogContent dividers>
        {/* Statistics */}
        {stats && (
          <Box mb={3}>
            <Typography variant="subtitle2" gutterBottom>
              Statistics
            </Typography>
            <Stack direction="row" spacing={2}>
              <Chip
                label={`Total: ${stats.total}`}
                variant="outlined"
              />
              <Chip
                icon={<CheckCircle2 size={16} />}
                label={`Success: ${stats.successful}`}
                color="success"
              />
              <Chip
                icon={<AlertCircle size={16} />}
                label={`Failed: ${stats.failed}`}
                color="error"
              />
              <Chip
                icon={<Clock size={16} />}
                label={`Retrying: ${stats.retrying}`}
                color="warning"
              />
              <Chip
                label={`Success Rate: ${stats.success_rate.toFixed(1)}%`}
                color={stats.success_rate >= 90 ? 'success' : stats.success_rate >= 70 ? 'warning' : 'error'}
              />
            </Stack>
          </Box>
        )}

        {/* Filter */}
        <Box mb={2}>
          <TextField
            select
            size="small"
            label="Filter by Status"
            value={filter}
            onChange={(e) => setFilter(e.target.value as WebhookExecutionStatus | 'All')}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="All">All</MenuItem>
            <MenuItem value="Success">Success</MenuItem>
            <MenuItem value="Failed">Failed</MenuItem>
            <MenuItem value="Retrying">Retrying</MenuItem>
            <MenuItem value="Pending">Pending</MenuItem>
          </TextField>
        </Box>

        {/* Logs */}
        {loading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : filteredLogs.length === 0 ? (
          <Alert severity="info">
            No execution logs found.
          </Alert>
        ) : (
          <Stack spacing={1}>
            {filteredLogs.map((log) => (
              <Accordion key={log.id}>
                <AccordionSummary expandIcon={<ChevronDown size={20} />}>
                  <Box display="flex" alignItems="center" gap={2} width="100%">
                    {getStatusIcon(log.execution_status)}
                    <Box flex={1}>
                      <Typography variant="body2">
                        {log.trigger_event} - {log.entity_type} #{log.entity_id}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {log.executed_at && format(new Date(log.executed_at), 'MMM d, yyyy HH:mm:ss')}
                      </Typography>
                    </Box>
                    <Chip
                      label={log.execution_status}
                      color={getStatusColor(log.execution_status)}
                      size="small"
                    />
                    {log.response_status && (
                      <Chip
                        label={`HTTP ${log.response_status}`}
                        size="small"
                        variant="outlined"
                      />
                    )}
                    {log.execution_time_ms && (
                      <Typography variant="caption" color="text.secondary">
                        {log.execution_time_ms}ms
                      </Typography>
                    )}
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <Stack spacing={2}>
                    {/* Request Details */}
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Request
                      </Typography>
                      <Typography variant="body2" fontFamily="monospace" color="text.secondary">
                        {log.request_method} {log.request_url}
                      </Typography>
                      {log.request_payload && (
                        <Box
                          mt={1}
                          p={2}
                          bgcolor="grey.100"
                          borderRadius={1}
                          sx={{ overflowX: 'auto' }}
                        >
                          <pre style={{ margin: 0, fontSize: '0.875rem' }}>
                            {JSON.stringify(log.request_payload, null, 2)}
                          </pre>
                        </Box>
                      )}
                    </Box>

                    {/* Response Details */}
                    {log.response_body && (
                      <Box>
                        <Typography variant="subtitle2" gutterBottom>
                          Response
                        </Typography>
                        <Box
                          p={2}
                          bgcolor="grey.100"
                          borderRadius={1}
                          sx={{ overflowX: 'auto' }}
                        >
                          <pre style={{ margin: 0, fontSize: '0.875rem' }}>
                            {JSON.stringify(log.response_body, null, 2)}
                          </pre>
                        </Box>
                      </Box>
                    )}

                    {/* Error Message */}
                    {log.error_message && (
                      <Alert severity="error">
                        {log.error_message}
                      </Alert>
                    )}

                    {/* Retry Information */}
                    {log.retry_count !== undefined && log.retry_count > 0 && (
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Retry Count: {log.retry_count}
                        </Typography>
                        {log.next_retry_at && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            Next Retry: {format(new Date(log.next_retry_at), 'MMM d, yyyy HH:mm:ss')}
                          </Typography>
                        )}
                      </Box>
                    )}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ExecutionLogsDialog;
