import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Box,
  Chip,
  InputAdornment,
  Alert,
} from '@mui/material';
import { Search, Copy } from 'lucide-react';
import { WebhookEntityType } from '../../../../domain/types/Webhook';
import { getVariablesForEntityType, WebhookVariableConfig } from '../../../../config/webhookVariables';

interface VariableBrowserProps {
  open: boolean;
  entityType: WebhookEntityType;
  onClose: () => void;
  onVariableSelect: (variable: string) => void;
}

const VariableBrowser: React.FC<VariableBrowserProps> = ({
  open,
  entityType,
  onClose,
  onVariableSelect,
}) => {
  const [variables, setVariables] = useState<WebhookVariableConfig[]>([]);
  const [filteredVariables, setFilteredVariables] = useState<WebhookVariableConfig[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedVariable, setCopiedVariable] = useState<string | null>(null);

  useEffect(() => {
    if (open && entityType) {
      loadVariables();
    }
  }, [open, entityType]);

  useEffect(() => {
    if (searchQuery) {
      const filtered = variables.filter(
        (v) =>
          v.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
          v.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredVariables(filtered);
    } else {
      setFilteredVariables(variables);
    }
  }, [searchQuery, variables]);

  const loadVariables = () => {
    const vars = getVariablesForEntityType(entityType);
    setVariables(vars);
    setFilteredVariables(vars);
  };

  const handleVariableClick = (variable: WebhookVariableConfig) => {
    onVariableSelect(variable.key);
    handleCopyToClipboard(variable.key);
  };

  const handleCopyToClipboard = (variableKey: string) => {
    const textToCopy = `{{${variableKey}}}`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedVariable(variableKey);
    setTimeout(() => setCopiedVariable(null), 2000);
  };

  const getDataTypeColor = (dataType: string): "primary" | "secondary" | "success" | "warning" | "error" | "info" => {
    const colors: Record<string, "primary" | "secondary" | "success" | "warning" | "error" | "info"> = {
      String: 'primary',
      Number: 'success',
      Boolean: 'warning',
      Date: 'info',
      Object: 'secondary',
      Array: 'error',
    };
    return colors[dataType] || 'default' as any;
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Available Variables for {entityType}
      </DialogTitle>
      <DialogContent dividers>
        <Box mb={2}>
          <TextField
            fullWidth
            placeholder="Search variables..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {filteredVariables.length === 0 ? (
          <Alert severity="info">
            No variables found for {entityType}.
          </Alert>
        ) : (
          <List>
            {filteredVariables.map((variable, index) => (
              <ListItem
                key={`${variable.key}-${index}`}
                disablePadding
                secondaryAction={
                  <Button
                    size="small"
                    startIcon={<Copy size={16} />}
                    onClick={() => handleCopyToClipboard(variable.key)}
                  >
                    {copiedVariable === variable.key ? 'Copied!' : 'Copy'}
                  </Button>
                }
              >
                <ListItemButton onClick={() => handleVariableClick(variable)}>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body1" fontFamily="monospace">
                          {`{{${variable.key}}}`}
                        </Typography>
                        <Chip
                          label={variable.dataType}
                          size="small"
                          color={getDataTypeColor(variable.dataType)}
                        />
                        {variable.required && (
                          <Chip label="Required" size="small" color="error" />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box mt={0.5}>
                        <Typography variant="body2" color="text.secondary">
                          {variable.description}
                        </Typography>
                        {variable.example && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontFamily: 'monospace', display: 'block', mt: 0.5 }}
                          >
                            Example: {variable.example}
                          </Typography>
                        )}
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

export default VariableBrowser;
