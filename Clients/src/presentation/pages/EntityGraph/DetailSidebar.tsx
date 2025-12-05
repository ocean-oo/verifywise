import React from 'react';
import {
  Box,
  Typography,
  IconButton,
  Divider,
  Button,
  Stack,
} from '@mui/material';
import Chip from '../../components/Chip';
import {
  X,
  ExternalLink,
  AlertTriangle,
  User,
  Calendar,
  Link as LinkIcon,
  ChevronRight,
  StickyNote,
  Edit3,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { EntityType, riskLevelColors } from './EntityNode';

export interface EntityDetails {
  id: string;
  entityType: EntityType;
  label: string;
  sublabel?: string;
  color: string;
  status?: string;
  riskLevel?: string;
  riskSource?: 'model' | 'project' | 'vendor';
  // Extended data from API
  rawData?: Record<string, unknown>;
  connectedEntities?: {
    type: string;
    count: number;
    items: Array<{ id: string; label: string }>;
  }[];
  // Annotation/note
  annotation?: string;
}

interface DetailSidebarProps {
  entity: EntityDetails | null;
  onClose: () => void;
  onNavigateToEntity: (entityType: string, id: string) => void;
  onEditAnnotation?: () => void;
}

const entityTypeLabels: Record<EntityType, string> = {
  useCase: 'Use case',
  model: 'Model',
  risk: 'Risk',
  vendor: 'Vendor',
  control: 'Control',
  evidence: 'Evidence',
  framework: 'Framework',
  user: 'User',
};

const entityRoutes: Record<EntityType, string> = {
  useCase: '/project-view',
  model: '/model-inventory',
  risk: '/risk-management',
  vendor: '/vendors',
  control: '/controls',
  evidence: '/file-manager',
  framework: '/framework',
  user: '/settings',
};

const statusColors: Record<string, string> = {
  'Approved': '#4caf50',
  'Pending': '#ff9800',
  'Restricted': '#f44336',
  'Blocked': '#9c27b0',
  'Open': '#2196f3',
  'In Progress': '#ff9800',
  'Resolved': '#4caf50',
  'Accepted': '#8bc34a',
  'Not started': '#9e9e9e',
  'In review': '#ff9800',
  'Reviewed': '#4caf50',
  'Requires follow-up': '#f44336',
};

const DetailSidebar: React.FC<DetailSidebarProps> = ({
  entity,
  onClose,
  onNavigateToEntity,
  onEditAnnotation,
}) => {
  const navigate = useNavigate();

  if (!entity) return null;

  const handleGoToEntity = () => {
    const route = entityRoutes[entity.entityType];
    if (route) {
      // Extract numeric ID from entity id (e.g., "project-1" -> "1")
      const numericId = entity.id.split('-').slice(1).join('-');
      navigate(`${route}?id=${numericId}`);
    }
  };

  const rawData = entity.rawData || {};

  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        right: 0,
        width: 360,
        height: '100%',
        backgroundColor: 'white',
        borderLeft: '1px solid #d0d5dd',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '-4px 0 12px rgba(0,0,0,0.08)',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid #d0d5dd',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '4px',
            backgroundColor: entity.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Typography sx={{ color: 'white', fontWeight: 600, fontSize: 14 }}>
            {entity.label.charAt(0).toUpperCase()}
          </Typography>
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 11,
              color: '#667085',
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              mb: 0.25,
            }}
          >
            {entityTypeLabels[entity.entityType]}
          </Typography>
          <Typography
            sx={{
              fontSize: 16,
              fontWeight: 600,
              color: '#101828',
              wordBreak: 'break-word',
            }}
          >
            {entity.label}
          </Typography>
          {entity.sublabel && (
            <Typography sx={{ fontSize: 13, color: '#667085' }}>
              {entity.sublabel}
            </Typography>
          )}
        </Box>
        <IconButton size="small" onClick={onClose} sx={{ mt: -0.5, mr: -0.5 }}>
          <X size={18} />
        </IconButton>
      </Box>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {/* Status/Risk Level */}
        {(entity.status || entity.riskLevel) && (
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: 12, color: '#667085', mb: 0.5 }}>
              {entity.riskLevel ? 'Risk level' : 'Status'}
            </Typography>
            <Chip
              label={entity.riskLevel || entity.status || ''}
              size="small"
              uppercase={false}
            />
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Quick Info */}
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#344054', mb: 1.5 }}>
          Details
        </Typography>

        <Stack spacing={1.5}>
          {Boolean(rawData.owner) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <User size={14} color="#667085" />
              <Typography sx={{ fontSize: 13, color: '#667085' }}>Owner:</Typography>
              <Typography sx={{ fontSize: 13, color: '#344054' }}>
                {String(rawData.owner)}
              </Typography>
            </Box>
          )}

          {Boolean(rawData.target_date) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Calendar size={14} color="#667085" />
              <Typography sx={{ fontSize: 13, color: '#667085' }}>Target date:</Typography>
              <Typography sx={{ fontSize: 13, color: '#344054' }}>
                {new Date(String(rawData.target_date)).toLocaleDateString()}
              </Typography>
            </Box>
          )}

          {Boolean(rawData.review_date) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Calendar size={14} color="#667085" />
              <Typography sx={{ fontSize: 13, color: '#667085' }}>Review date:</Typography>
              <Typography sx={{ fontSize: 13, color: '#344054' }}>
                {new Date(String(rawData.review_date)).toLocaleDateString()}
              </Typography>
            </Box>
          )}

          {Boolean(rawData.provider) && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <LinkIcon size={14} color="#667085" />
              <Typography sx={{ fontSize: 13, color: '#667085' }}>Provider:</Typography>
              <Typography sx={{ fontSize: 13, color: '#344054' }}>
                {String(rawData.provider)}
              </Typography>
            </Box>
          )}

          {Boolean(rawData.description) && (
            <Box>
              <Typography sx={{ fontSize: 13, color: '#667085', mb: 0.5 }}>
                Description:
              </Typography>
              <Typography sx={{ fontSize: 13, color: '#344054', lineHeight: 1.5 }}>
                {String(rawData.description).substring(0, 200)}
                {String(rawData.description).length > 200 ? '...' : ''}
              </Typography>
            </Box>
          )}
        </Stack>

        {/* Annotation/Note */}
        {(entity.annotation || onEditAnnotation) && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <StickyNote size={14} color="#8b5cf6" />
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#344054' }}>
                  Note
                </Typography>
              </Box>
              {onEditAnnotation && (
                <Button
                  size="small"
                  onClick={onEditAnnotation}
                  startIcon={<Edit3 size={12} />}
                  sx={{
                    fontSize: 11,
                    color: '#667085',
                    textTransform: 'none',
                    minWidth: 'auto',
                    p: '2px 8px',
                    '&:hover': { backgroundColor: '#f3f4f6' },
                  }}
                >
                  {entity.annotation ? 'Edit' : 'Add'}
                </Button>
              )}
            </Box>
            {entity.annotation ? (
              <Box
                sx={{
                  p: 1.5,
                  backgroundColor: '#faf5ff',
                  border: '1px solid #e9d5ff',
                  borderRadius: '4px',
                }}
              >
                <Typography sx={{ fontSize: 13, color: '#344054', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                  {entity.annotation}
                </Typography>
              </Box>
            ) : (
              <Typography sx={{ fontSize: 12, color: '#9ca3af', fontStyle: 'italic' }}>
                No note added yet
              </Typography>
            )}
          </>
        )}

        {/* Connected Entities */}
        {entity.connectedEntities && entity.connectedEntities.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#344054', mb: 1.5 }}>
              Connected entities
            </Typography>
            <Stack spacing={1}>
              {entity.connectedEntities.map((connection) => (
                <Box
                  key={connection.type}
                  sx={{
                    p: 1.5,
                    backgroundColor: '#f9fafb',
                    borderRadius: '4px',
                    border: '1px solid #e5e7eb',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                    <Typography sx={{ fontSize: 12, color: '#667085', textTransform: 'capitalize' }}>
                      {connection.type.replace(/([A-Z])/g, ' $1').trim()}s
                    </Typography>
                    <Chip
                      size="small"
                      label={String(connection.count)}
                      sx={{ height: 20, fontSize: 11, backgroundColor: '#e5e7eb' }}
                    />
                  </Box>
                  {connection.items.slice(0, 3).map((item) => (
                    <Box
                      key={item.id}
                      onClick={() => onNavigateToEntity(connection.type, item.id)}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        py: 0.5,
                        cursor: 'pointer',
                        '&:hover': { color: '#13715B' },
                      }}
                    >
                      <Typography sx={{ fontSize: 12, color: '#344054' }}>
                        {item.label}
                      </Typography>
                      <ChevronRight size={12} color="#667085" />
                    </Box>
                  ))}
                  {connection.items.length > 3 && (
                    <Typography sx={{ fontSize: 11, color: '#667085', mt: 0.5 }}>
                      +{connection.items.length - 3} more
                    </Typography>
                  )}
                </Box>
              ))}
            </Stack>
          </>
        )}

        {/* Risk Warning */}
        {entity.riskLevel && ['High', 'Critical', 'High risk', 'Very high risk'].includes(entity.riskLevel) && (
          <>
            <Divider sx={{ my: 2 }} />
            <Box
              sx={{
                p: 1.5,
                backgroundColor: '#fef3f2',
                border: '1px solid #fecaca',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
              }}
            >
              <AlertTriangle size={16} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
              <Box>
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#dc2626' }}>
                  High risk detected
                </Typography>
                <Typography sx={{ fontSize: 12, color: '#7f1d1d', lineHeight: 1.4 }}>
                  This {entityTypeLabels[entity.entityType].toLowerCase()} requires immediate attention.
                </Typography>
              </Box>
            </Box>
          </>
        )}
      </Box>

      {/* Footer */}
      <Box
        sx={{
          p: 2,
          borderTop: '1px solid #d0d5dd',
          display: 'flex',
          gap: 1,
        }}
      >
        <Button
          variant="outlined"
          size="small"
          fullWidth
          onClick={onClose}
          sx={{
            borderColor: '#d0d5dd',
            color: '#344054',
            textTransform: 'none',
            height: 34,
            '&:hover': { borderColor: '#9ca3af', backgroundColor: '#f9fafb' },
          }}
        >
          Close
        </Button>
        <Button
          variant="contained"
          size="small"
          fullWidth
          onClick={handleGoToEntity}
          endIcon={<ExternalLink size={14} />}
          sx={{
            backgroundColor: '#13715B',
            textTransform: 'none',
            height: 34,
            '&:hover': { backgroundColor: '#0f5a48' },
          }}
        >
          Go to {entityTypeLabels[entity.entityType].toLowerCase()}
        </Button>
      </Box>
    </Box>
  );
};

export default DetailSidebar;
