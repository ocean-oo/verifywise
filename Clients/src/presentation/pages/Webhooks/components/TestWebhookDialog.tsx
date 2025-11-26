import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Stack,
  Chip,
} from '@mui/material';
import { Play, CheckCircle2, XCircle } from 'lucide-react';
import { WebhookIntegration, WebhookTestResult } from '../../../../domain/types/Webhook';
import { webhookService } from '../../../../infrastructure/api/webhookService';

interface TestWebhookDialogProps {
  open: boolean;
  webhook: WebhookIntegration | null;
  onClose: () => void;
}

const TestWebhookDialog: React.FC<TestWebhookDialogProps> = ({
  open,
  webhook,
  onClose,
}) => {
  const [testData, setTestData] = useState<string>('{\n  "id": 1,\n  "name": "Test Entity"\n}');
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<WebhookTestResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTest = async () => {
    if (!webhook) return;

    setTesting(true);
    setResult(null);
    setError(null);

    try {
      const parsedData = JSON.parse(testData);
      const testResult = await webhookService.testWebhook(webhook.id!, parsedData);
      setResult(testResult);
    } catch (err: any) {
      if (err instanceof SyntaxError) {
        setError('Invalid JSON format');
      } else {
        setError(err.message || 'Failed to test webhook');
      }
    } finally {
      setTesting(false);
    }
  };

  const handleClose = () => {
    setTestData('{\n  "id": 1,\n  "name": "Test Entity"\n}');
    setResult(null);
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Test Webhook - {webhook?.name}
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Webhook Details
            </Typography>
            <Stack direction="row" spacing={1}>
              <Chip label={webhook?.platform_type} size="small" />
              <Chip label={webhook?.entity_type} size="small" variant="outlined" />
              <Chip label={webhook?.http_method} size="small" />
            </Stack>
          </Box>

          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Test Data (JSON)
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={8}
              value={testData}
              onChange={(e) => setTestData(e.target.value)}
              placeholder='{\n  "id": 1,\n  "name": "Test Entity"\n}'
              sx={{ fontFamily: 'monospace' }}
              error={Boolean(error)}
              helperText={error}
            />
          </Box>

          {result && (
            <Alert
              severity={result.success ? 'success' : 'error'}
              icon={result.success ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            >
              <Typography variant="body2" fontWeight="bold">
                {result.message}
              </Typography>
              {result.log && (
                <Box mt={1}>
                  <Typography variant="caption" display="block">
                    Status: {result.log.execution_status}
                  </Typography>
                  {result.log.response_status && (
                    <Typography variant="caption" display="block">
                      HTTP Status: {result.log.response_status}
                    </Typography>
                  )}
                  {result.log.execution_time_ms && (
                    <Typography variant="caption" display="block">
                      Execution Time: {result.log.execution_time_ms}ms
                    </Typography>
                  )}
                  {result.log.error_message && (
                    <Typography variant="caption" display="block" color="error">
                      Error: {result.log.error_message}
                    </Typography>
                  )}
                </Box>
              )}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Close</Button>
        <Button
          variant="contained"
          startIcon={testing ? <CircularProgress size={16} /> : <Play size={16} />}
          onClick={handleTest}
          disabled={testing || !webhook}
        >
          {testing ? 'Testing...' : 'Test Webhook'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TestWebhookDialog;
