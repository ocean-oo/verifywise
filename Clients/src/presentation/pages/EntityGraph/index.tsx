import React, { useCallback, useEffect, useState, useMemo, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  BackgroundVariant,
  Position,
  MarkerType,
  Panel,
  useReactFlow,
  ReactFlowProvider,
  SelectionMode,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Box,
  Typography,
  Chip,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  TextField,
  InputAdornment,
  Switch,
  LinearProgress,
  Button,
  Menu,
  MenuItem,
  Divider as MuiDivider,
} from '@mui/material';
import {
  Search,
  AlertTriangle,
  Edit3,
  Eye,
  Link2,
  X,
  Users,
  Download,
} from 'lucide-react';
import { fetchEntityGraphData, EntityGraphData } from '../../../application/repository/entityGraph.repository';
import EntityNode, { EntityType } from './EntityNode';
import DetailSidebar, { EntityDetails } from './DetailSidebar';

// Entity type colors following VerifyWise design system
const entityColors: Record<EntityType, string> = {
  useCase: '#13715B',     // Primary green
  model: '#2196F3',       // Blue
  risk: '#f44336',        // Red
  vendor: '#9c27b0',      // Purple
  control: '#00bcd4',     // Cyan
  evidence: '#ff9800',    // Orange
  framework: '#607d8b',   // Blue grey
  user: '#795548',        // Brown
};

// Entity type labels
const entityLabels: Record<EntityType, string> = {
  useCase: 'Use cases',
  model: 'Models',
  risk: 'Risks',
  vendor: 'Vendors',
  control: 'Controls',
  evidence: 'Evidence',
  framework: 'Frameworks',
  user: 'Users',
};

// Risk level priority for coloring
const riskPriority: Record<string, number> = {
  'Critical': 4,
  'Very high risk': 4,
  'High': 3,
  'High risk': 3,
  'Medium': 2,
  'Medium risk': 2,
  'Low': 1,
  'Low risk': 1,
  'Very low risk': 0,
};

// Custom node types
const nodeTypes = {
  entity: EntityNode,
};

interface ExtendedNodeData {
  label: string;
  sublabel?: string;
  entityType: EntityType;
  color: string;
  status?: string;
  riskLevel?: string;
  riskSource?: 'model' | 'project' | 'vendor';
  rawData?: Record<string, unknown>;
  hasHighRisk?: boolean;
  connectedRiskCount?: number;
  [key: string]: unknown;
}

// Generate nodes and edges from entity data
function generateNodesAndEdges(
  data: EntityGraphData,
  visibleEntities: string[],
  showProblemsOnly: boolean,
  searchQuery: string
): { nodes: Node[]; edges: Edge[]; entityLookup: Map<string, Record<string, unknown>> } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const entityLookup = new Map<string, Record<string, unknown>>();
  const createdNodeIds = new Set<string>(); // Track created nodes to avoid dangling edges

  // Layout configuration - concentric circles
  const centerX = 600;
  const centerY = 400;
  const useCaseRadius = 180;
  const modelRadius = 350;
  const vendorRadius = 350;
  const riskRadius = 500;
  const controlRadius = 450;
  const evidenceRadius = 550;

  // Filter non-organizational use cases
  const regularUseCases = data.useCases.filter(p => !(p as { is_organizational?: boolean }).is_organizational);

  // Check if entity has high risk
  const hasHighRisk = (riskLevel?: string) => {
    return riskLevel && riskPriority[riskLevel] >= 3;
  };

  // Filter by search query
  const matchesSearch = (label: string, sublabel?: string) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return label.toLowerCase().includes(query) || (sublabel?.toLowerCase().includes(query) ?? false);
  };

  // Add Use Case nodes in a circle at the center
  if (visibleEntities.includes('useCases')) {
    regularUseCases.forEach((useCase, index) => {
      const useCaseHasHighRisk = data.risks.some(
        r => r.project_id === useCase.id && hasHighRisk(r.risk_level)
      );

      if (showProblemsOnly && !useCaseHasHighRisk) return;
      if (!matchesSearch(useCase.uc_id || useCase.project_title, useCase.project_title)) return;

      const angle = (2 * Math.PI * index) / Math.max(regularUseCases.length, 1);
      const nodeId = `useCase-${useCase.id}`;

      entityLookup.set(nodeId, useCase as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + useCaseRadius * Math.cos(angle),
          y: centerY + useCaseRadius * Math.sin(angle),
        },
        data: {
          label: useCase.uc_id || useCase.project_title,
          sublabel: useCase.project_title,
          entityType: 'useCase',
          color: useCaseHasHighRisk ? entityColors.risk : entityColors.useCase,
          hasHighRisk: useCaseHasHighRisk,
          rawData: useCase,
        } as ExtendedNodeData,
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: false, // Read-only mode
      });
      createdNodeIds.add(nodeId);
    });
  }

  // Add Model nodes
  if (visibleEntities.includes('models')) {
    data.models.forEach((model, index) => {
      const modelHasHighRisk = data.risks.some(
        r => r.model_id === model.id && hasHighRisk(r.risk_level)
      );

      if (showProblemsOnly && !modelHasHighRisk) return;
      if (!matchesSearch(model.model, model.provider)) return;

      const angle = (2 * Math.PI * index) / Math.max(data.models.length, 1) - Math.PI / 4;
      const nodeId = `model-${model.id}`;

      entityLookup.set(nodeId, model as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + modelRadius * Math.cos(angle) - 250,
          y: centerY + modelRadius * Math.sin(angle),
        },
        data: {
          label: model.model,
          sublabel: model.provider,
          entityType: 'model',
          color: modelHasHighRisk ? entityColors.risk : entityColors.model,
          status: model.status,
          hasHighRisk: modelHasHighRisk,
          rawData: model,
        } as ExtendedNodeData,
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: false,
      });
      createdNodeIds.add(nodeId);

      // Connect models to their use cases (only if target exists)
      if (visibleEntities.includes('useCases') && model.projects?.length) {
        model.projects.forEach((projectId) => {
          const targetId = `useCase-${projectId}`;
          if (createdNodeIds.has(targetId)) {
            edges.push({
              id: `model-${model.id}-useCase-${projectId}`,
              source: `model-${model.id}`,
              target: targetId,
              type: 'smoothstep',
              animated: false,
              label: 'used by',
              labelStyle: { fontSize: 9, fill: '#667085' },
              labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
              style: { stroke: entityColors.model, strokeWidth: 1.5 },
              markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.model, width: 15, height: 15 },
            });
          }
        });
      }
    });
  }

  // Add Vendor nodes
  if (visibleEntities.includes('vendors')) {
    data.vendors.forEach((vendor, index) => {
      const vendorHasHighRisk = data.risks.some(
        r => r.vendor_id === vendor.id && hasHighRisk(r.risk_level)
      );

      if (showProblemsOnly && !vendorHasHighRisk) return;
      if (!matchesSearch(vendor.vendor_name)) return;

      const angle = (2 * Math.PI * index) / Math.max(data.vendors.length, 1) + Math.PI / 4;
      const nodeId = `vendor-${vendor.id}`;

      entityLookup.set(nodeId, vendor as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + vendorRadius * Math.cos(angle) + 250,
          y: centerY + vendorRadius * Math.sin(angle),
        },
        data: {
          label: vendor.vendor_name,
          entityType: 'vendor',
          color: vendorHasHighRisk ? entityColors.risk : entityColors.vendor,
          status: vendor.review_status,
          hasHighRisk: vendorHasHighRisk,
          rawData: vendor,
        } as ExtendedNodeData,
        sourcePosition: Position.Left,
        targetPosition: Position.Right,
        draggable: false,
      });
      createdNodeIds.add(nodeId);

      // Connect vendors to use cases (only if target exists)
      if (visibleEntities.includes('useCases') && vendor.projects?.length) {
        vendor.projects.forEach((projectId) => {
          const targetId = `useCase-${projectId}`;
          if (createdNodeIds.has(targetId)) {
            edges.push({
              id: `vendor-${vendor.id}-useCase-${projectId}`,
              source: `vendor-${vendor.id}`,
              target: targetId,
              type: 'smoothstep',
              animated: false,
              label: 'supplies',
              labelStyle: { fontSize: 9, fill: '#667085' },
              labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
              style: { stroke: entityColors.vendor, strokeWidth: 1.5 },
              markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.vendor, width: 15, height: 15 },
            });
          }
        });
      }
    });
  }

  // Add Risk nodes
  if (visibleEntities.includes('risks')) {
    data.risks.forEach((risk, index) => {
      const isHighRisk = hasHighRisk(risk.risk_level);
      if (showProblemsOnly && !isHighRisk) return;
      if (!matchesSearch(risk.risk_name)) return;

      const angle = (2 * Math.PI * index) / Math.max(data.risks.length, 1);
      const nodeId = `risk-${risk.id}`;

      entityLookup.set(nodeId, risk as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + riskRadius * Math.cos(angle),
          y: centerY + riskRadius * Math.sin(angle),
        },
        data: {
          label: risk.risk_name.substring(0, 30) + (risk.risk_name.length > 30 ? '...' : ''),
          entityType: 'risk',
          color: entityColors.risk,
          riskLevel: risk.risk_level,
          riskSource: risk.source,
          hasHighRisk: isHighRisk,
          rawData: risk,
        } as ExtendedNodeData,
        sourcePosition: Position.Top,
        targetPosition: Position.Bottom,
        draggable: false,
      });
      createdNodeIds.add(nodeId);

      // Connect risks to their source entities (only if target exists)
      if (risk.model_id && visibleEntities.includes('models')) {
        const targetId = `model-${risk.model_id}`;
        if (createdNodeIds.has(targetId)) {
          edges.push({
            id: `risk-${risk.id}-model-${risk.model_id}`,
            source: `risk-${risk.id}`,
            target: targetId,
            type: 'smoothstep',
            label: 'affects',
            labelStyle: { fontSize: 9, fill: '#667085' },
            labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
            style: { stroke: entityColors.risk, strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.risk, width: 15, height: 15 },
          });
        }
      }
      if (risk.project_id && visibleEntities.includes('useCases')) {
        const targetId = `useCase-${risk.project_id}`;
        if (createdNodeIds.has(targetId)) {
          edges.push({
            id: `risk-${risk.id}-useCase-${risk.project_id}`,
            source: `risk-${risk.id}`,
            target: targetId,
            type: 'smoothstep',
            label: 'affects',
            labelStyle: { fontSize: 9, fill: '#667085' },
            labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
            style: { stroke: entityColors.risk, strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.risk, width: 15, height: 15 },
          });
        }
      }
      if (risk.vendor_id && visibleEntities.includes('vendors')) {
        const targetId = `vendor-${risk.vendor_id}`;
        if (createdNodeIds.has(targetId)) {
          edges.push({
            id: `risk-${risk.id}-vendor-${risk.vendor_id}`,
            source: `risk-${risk.id}`,
            target: targetId,
            type: 'smoothstep',
            label: 'affects',
            labelStyle: { fontSize: 9, fill: '#667085' },
            labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
            style: { stroke: entityColors.risk, strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.risk, width: 15, height: 15 },
          });
        }
      }
    });
  }

  // Add Control nodes
  if (visibleEntities.includes('controls')) {
    data.controls.forEach((control, index) => {
      if (!matchesSearch(control.title)) return;
      // Skip in problems-only mode (controls don't have direct risk level)
      if (showProblemsOnly) return;

      const angle = (2 * Math.PI * index) / Math.max(data.controls.length, 1) + Math.PI / 6;
      const nodeId = `control-${control.id}`;

      entityLookup.set(nodeId, control as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + controlRadius * Math.cos(angle) - 150,
          y: centerY + controlRadius * Math.sin(angle) + 100,
        },
        data: {
          label: control.title.substring(0, 30) + (control.title.length > 30 ? '...' : ''),
          entityType: 'control',
          color: entityColors.control,
          status: control.status,
          rawData: control,
        } as ExtendedNodeData,
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: false,
      });
      createdNodeIds.add(nodeId);

      // Connect controls to use cases (only if target exists)
      if (control.project_id && visibleEntities.includes('useCases')) {
        const targetId = `useCase-${control.project_id}`;
        if (createdNodeIds.has(targetId)) {
          edges.push({
            id: `control-${control.id}-useCase-${control.project_id}`,
            source: `control-${control.id}`,
            target: targetId,
            type: 'smoothstep',
            label: 'protects',
            labelStyle: { fontSize: 9, fill: '#667085' },
            labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
            style: { stroke: entityColors.control, strokeWidth: 1.5, strokeDasharray: '5,5' },
            markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.control, width: 15, height: 15 },
          });
        }
      }
    });
  }

  // Add Evidence nodes
  if (visibleEntities.includes('evidence')) {
    data.evidence.forEach((ev, index) => {
      if (!matchesSearch(ev.name)) return;
      // Skip in problems-only mode (evidence doesn't have direct risk level)
      if (showProblemsOnly) return;

      const angle = (2 * Math.PI * index) / Math.max(data.evidence.length, 1) + Math.PI / 3;
      const nodeId = `evidence-${ev.id}`;

      entityLookup.set(nodeId, ev as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + evidenceRadius * Math.cos(angle) + 150,
          y: centerY + evidenceRadius * Math.sin(angle) + 100,
        },
        data: {
          label: ev.name.substring(0, 25) + (ev.name.length > 25 ? '...' : ''),
          entityType: 'evidence',
          color: entityColors.evidence,
          rawData: ev,
        } as ExtendedNodeData,
        sourcePosition: Position.Left,
        targetPosition: Position.Right,
        draggable: false,
      });
      createdNodeIds.add(nodeId);

      // Connect evidence to controls (only if target exists)
      if (ev.control_id && visibleEntities.includes('controls')) {
        const targetId = `control-${ev.control_id}`;
        if (createdNodeIds.has(targetId)) {
          edges.push({
            id: `evidence-${ev.id}-control-${ev.control_id}`,
            source: `evidence-${ev.id}`,
            target: targetId,
            type: 'smoothstep',
            label: 'supports',
            labelStyle: { fontSize: 9, fill: '#667085' },
            labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
            style: { stroke: entityColors.evidence, strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: entityColors.evidence, width: 15, height: 15 },
          });
        }
      }
    });
  }

  // Add Framework nodes
  if (visibleEntities.includes('frameworks')) {
    data.frameworks.forEach((framework, index) => {
      if (!matchesSearch(framework.name)) return;
      // Skip in problems-only mode (frameworks don't have direct risk level)
      if (showProblemsOnly) return;

      const angle = (2 * Math.PI * index) / Math.max(data.frameworks.length, 1) + Math.PI / 2;
      const nodeId = `framework-${framework.id}`;

      entityLookup.set(nodeId, framework as unknown as Record<string, unknown>);

      nodes.push({
        id: nodeId,
        type: 'entity',
        position: {
          x: centerX + modelRadius * Math.cos(angle) - 400,
          y: centerY + 150 + modelRadius * Math.sin(angle),
        },
        data: {
          label: framework.name,
          entityType: 'framework',
          color: entityColors.framework,
          rawData: framework,
        } as ExtendedNodeData,
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        draggable: false,
      });
      createdNodeIds.add(nodeId);
    });

    // Connect models to frameworks (only if both nodes exist)
    if (visibleEntities.includes('models')) {
      data.models.forEach((model) => {
        const sourceId = `model-${model.id}`;
        if (!createdNodeIds.has(sourceId)) return;

        if (model.frameworks?.length) {
          model.frameworks.forEach((frameworkId) => {
            const targetId = `framework-${frameworkId}`;
            if (createdNodeIds.has(targetId)) {
              edges.push({
                id: `model-${model.id}-framework-${frameworkId}`,
                source: sourceId,
                target: targetId,
                type: 'smoothstep',
                label: 'complies with',
                labelStyle: { fontSize: 9, fill: '#667085' },
                labelBgStyle: { fill: 'white', fillOpacity: 0.8 },
                style: { stroke: entityColors.framework, strokeWidth: 1, strokeDasharray: '5,5' },
              });
            }
          });
        }
      });
    }
  }

  return { nodes, edges, entityLookup };
}

// Helper to get connected entities for sidebar
function getConnectedEntities(
  nodeId: string,
  edges: Edge[],
  entityLookup: Map<string, Record<string, unknown>>
): EntityDetails['connectedEntities'] {
  const connected: Map<string, { id: string; label: string }[]> = new Map();

  edges.forEach(edge => {
    let connectedNodeId: string | null = null;
    if (edge.source === nodeId) {
      connectedNodeId = edge.target;
    } else if (edge.target === nodeId) {
      connectedNodeId = edge.source;
    }

    if (connectedNodeId) {
      const [type] = connectedNodeId.split('-');
      const entity = entityLookup.get(connectedNodeId);
      if (entity) {
        const items = connected.get(type) || [];
        const label = (entity as { project_title?: string }).project_title
          || (entity as { model?: string }).model
          || (entity as { vendor_name?: string }).vendor_name
          || (entity as { risk_name?: string }).risk_name
          || (entity as { title?: string }).title
          || (entity as { name?: string }).name
          || 'Unknown';
        items.push({ id: connectedNodeId, label });
        connected.set(type, items);
      }
    }
  });

  return Array.from(connected.entries()).map(([type, items]) => ({
    type,
    count: items.length,
    items,
  }));
}

// Context menu state interface
interface ContextMenuState {
  mouseX: number;
  mouseY: number;
  nodeId: string;
  nodeData: ExtendedNodeData;
}

// Find shortest path between two nodes using BFS
function findShortestPath(
  startId: string,
  endId: string,
  edges: Edge[]
): string[] {
  if (startId === endId) return [startId];

  const adjacencyList = new Map<string, string[]>();
  edges.forEach(edge => {
    if (!adjacencyList.has(edge.source)) adjacencyList.set(edge.source, []);
    if (!adjacencyList.has(edge.target)) adjacencyList.set(edge.target, []);
    adjacencyList.get(edge.source)!.push(edge.target);
    adjacencyList.get(edge.target)!.push(edge.source);
  });

  const queue: { id: string; path: string[] }[] = [{ id: startId, path: [startId] }];
  const visited = new Set<string>([startId]);

  while (queue.length > 0) {
    const { id, path } = queue.shift()!;
    const neighbors = adjacencyList.get(id) || [];

    for (const neighbor of neighbors) {
      if (neighbor === endId) {
        return [...path, neighbor];
      }
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push({ id: neighbor, path: [...path, neighbor] });
      }
    }
  }

  return []; // No path found
}

const EntityGraphInner: React.FC = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [entityData, setEntityData] = useState<EntityGraphData | null>(null);
  const [visibleEntities, setVisibleEntities] = useState<string[]>([
    'useCases', 'models', 'vendors', 'risks'
  ]);
  const [selectedEntity, setSelectedEntity] = useState<EntityDetails | null>(null);
  const [entityLookup, setEntityLookup] = useState<Map<string, Record<string, unknown>>>(new Map());
  const [showProblemsOnly, setShowProblemsOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Phase 2: Interaction state
  const [editMode, setEditMode] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Set<string>>(new Set());
  const [pathStartNode, setPathStartNode] = useState<string | null>(null);
  const [highlightedPath, setHighlightedPath] = useState<string[]>([]);

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { fitView } = useReactFlow();

  // Fetch data on mount with progress tracking
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setLoadingProgress(0);
        const data = await fetchEntityGraphData((loaded, total) => {
          setLoadingProgress(Math.round((loaded / total) * 100));
        });
        setEntityData(data);
        setError(null);
      } catch (err) {
        setError('Failed to load entity data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Update nodes and edges when data or filters change
  useEffect(() => {
    if (entityData) {
      const { nodes: newNodes, edges: newEdges, entityLookup: newLookup } = generateNodesAndEdges(
        entityData,
        visibleEntities,
        showProblemsOnly,
        searchQuery
      );
      setNodes(newNodes);
      setEdges(newEdges);
      setEntityLookup(newLookup);

      // Fit view after updating nodes with smooth animation
      const timeoutId = setTimeout(() => fitView({ padding: 0.2, duration: 500 }), 100);

      // Cleanup timeout on unmount or re-render
      return () => clearTimeout(timeoutId);
    }
  }, [entityData, visibleEntities, showProblemsOnly, searchQuery, setNodes, setEdges, fitView]);

  const handleVisibilityChange = useCallback(
    (_event: React.MouseEvent<HTMLElement>, newVisibility: string[]) => {
      if (newVisibility.length > 0) {
        setVisibleEntities(newVisibility);
      }
    },
    []
  );

  // Handle node click with modifier support
  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      const nodeData = node.data as ExtendedNodeData;

      // Ctrl+click: Path highlighting
      if (event.ctrlKey || event.metaKey) {
        if (pathStartNode === node.id) {
          // Ctrl+click same node again - clear path highlighting
          setPathStartNode(null);
          setHighlightedPath([]);
        } else if (pathStartNode) {
          // Find and highlight path between pathStartNode and this node
          const path = findShortestPath(pathStartNode, node.id, edges);
          setHighlightedPath(path);
          setPathStartNode(null);
        } else {
          // Set this as the start node for path
          setPathStartNode(node.id);
          setHighlightedPath([node.id]);
        }
        return;
      }

      // Shift+click: Multi-select
      if (event.shiftKey) {
        setSelectedNodes(prev => {
          const newSet = new Set(prev);
          if (newSet.has(node.id)) {
            newSet.delete(node.id);
          } else {
            newSet.add(node.id);
          }
          return newSet;
        });
        return;
      }

      // Clear path and multi-select on regular click
      setHighlightedPath([]);
      setPathStartNode(null);
      setSelectedNodes(new Set());

      // Open sidebar with entity details
      const connectedEntities = getConnectedEntities(node.id, edges, entityLookup);
      setSelectedEntity({
        id: node.id,
        entityType: nodeData.entityType as EntityDetails['entityType'],
        label: nodeData.label,
        sublabel: nodeData.sublabel,
        color: nodeData.color,
        status: nodeData.status,
        riskLevel: nodeData.riskLevel,
        rawData: nodeData.rawData,
        connectedEntities,
      });
    },
    [edges, entityLookup, pathStartNode]
  );

  // Handle right-click context menu
  const handleNodeContextMenu = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      const nodeData = node.data as ExtendedNodeData;
      setContextMenu({
        mouseX: event.clientX,
        mouseY: event.clientY,
        nodeId: node.id,
        nodeData,
      });
    },
    []
  );

  // Close context menu
  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  // Context menu actions
  const handleViewDetails = useCallback(() => {
    if (contextMenu) {
      const node = nodes.find(n => n.id === contextMenu.nodeId);
      if (node) {
        handleNodeClick({ ctrlKey: false, shiftKey: false, metaKey: false } as React.MouseEvent, node);
      }
    }
    setContextMenu(null);
  }, [contextMenu, nodes, handleNodeClick]);

  const handleShowConnections = useCallback(() => {
    if (contextMenu) {
      // Highlight all edges connected to this node
      const connectedNodeIds = new Set<string>();
      connectedNodeIds.add(contextMenu.nodeId);
      edges.forEach(edge => {
        if (edge.source === contextMenu.nodeId) {
          connectedNodeIds.add(edge.target);
        } else if (edge.target === contextMenu.nodeId) {
          connectedNodeIds.add(edge.source);
        }
      });
      setHighlightedPath(Array.from(connectedNodeIds));
    }
    setContextMenu(null);
  }, [contextMenu, edges]);

  // Clear path highlighting
  const handleClearPath = useCallback(() => {
    setHighlightedPath([]);
    setPathStartNode(null);
  }, []);

  // Clear multi-selection
  const handleClearSelection = useCallback(() => {
    setSelectedNodes(new Set());
  }, []);

  // Handle selection change from ReactFlow (for lasso selection)
  const handleSelectionChange = useCallback(({ nodes: selectedFlowNodes }: { nodes: Node[] }) => {
    setSelectedNodes(new Set(selectedFlowNodes.map(n => n.id)));
  }, []);

  const handleCloseSidebar = useCallback(() => {
    setSelectedEntity(null);
  }, []);

  const handleNavigateToEntity = useCallback(
    (_entityType: string, id: string) => {
      const node = nodes.find(n => n.id === id);
      if (node) {
        handleNodeClick({ ctrlKey: false, shiftKey: false, metaKey: false } as React.MouseEvent, node);
      }
    },
    [nodes, handleNodeClick]
  );

  // Entity counts for legend
  const entityCounts = useMemo(() => {
    if (!entityData) return null;
    return {
      useCases: entityData.useCases.filter(p => !(p as { is_organizational?: boolean }).is_organizational).length,
      models: entityData.models.length,
      risks: entityData.risks.length,
      vendors: entityData.vendors.length,
      controls: entityData.controls.length,
      evidence: entityData.evidence.length,
      frameworks: entityData.frameworks.length,
    };
  }, [entityData]);

  // Problem counts (high-risk items)
  const problemCounts = useMemo(() => {
    if (!entityData) return { total: 0, high: 0 };
    let high = 0;
    entityData.risks.forEach(r => {
      if (riskPriority[r.risk_level] >= 3) high++;
    });
    return { total: high, high };
  }, [entityData]);

  // Apply highlighting styles to nodes
  const styledNodes = useMemo(() => {
    return nodes.map(node => {
      const isHighlighted = highlightedPath.includes(node.id);
      const isSelected = selectedNodes.has(node.id);
      const isPathStart = node.id === pathStartNode;

      return {
        ...node,
        style: {
          ...node.style,
          opacity: highlightedPath.length > 0 && !isHighlighted ? 0.3 : 1,
          filter: isSelected ? 'drop-shadow(0 0 8px #13715B)' : undefined,
          outline: isPathStart ? '3px dashed #13715B' : undefined,
          outlineOffset: '4px',
        },
        selected: isSelected,
        draggable: editMode,
      };
    });
  }, [nodes, highlightedPath, selectedNodes, pathStartNode, editMode]);

  // Apply highlighting styles to edges
  const styledEdges = useMemo(() => {
    const pathEdgeIds = new Set<string>();
    for (let i = 0; i < highlightedPath.length - 1; i++) {
      const source = highlightedPath[i];
      const target = highlightedPath[i + 1];
      // Check both directions
      pathEdgeIds.add(`${source}-${target}`);
      pathEdgeIds.add(`${target}-${source}`);
    }

    return edges.map(edge => {
      const edgeKey1 = `${edge.source}-${edge.target}`;
      const edgeKey2 = `${edge.target}-${edge.source}`;
      const isOnPath = pathEdgeIds.has(edgeKey1) || pathEdgeIds.has(edgeKey2);
      const isConnectedToHighlighted = highlightedPath.includes(edge.source) && highlightedPath.includes(edge.target);

      return {
        ...edge,
        style: {
          ...edge.style,
          opacity: highlightedPath.length > 0 && !isConnectedToHighlighted ? 0.15 : 1,
          strokeWidth: isOnPath ? 3 : edge.style?.strokeWidth || 1.5,
          stroke: isOnPath ? '#13715B' : edge.style?.stroke,
        },
        animated: isOnPath,
      };
    });
  }, [edges, highlightedPath]);

  // Loading state with progress bar
  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        gap: 2,
        p: 4,
      }}>
        <Typography sx={{ fontSize: 14, color: '#667085' }}>
          Loading entity graph...
        </Typography>
        <Box sx={{ width: '300px' }}>
          <LinearProgress
            variant="determinate"
            value={loadingProgress}
            sx={{
              height: 8,
              borderRadius: 4,
              backgroundColor: '#e5e7eb',
              '& .MuiLinearProgress-bar': {
                backgroundColor: '#13715B',
                borderRadius: 4,
              }
            }}
          />
        </Box>
        <Typography sx={{ fontSize: 12, color: '#9ca3af' }}>
          {loadingProgress}% complete
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box ref={reactFlowWrapper} sx={{ width: '100%', height: 'calc(100vh - 64px)', position: 'relative' }}>
      <ReactFlow
        nodes={styledNodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        onSelectionChange={handleSelectionChange}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.05}
        maxZoom={2}
        nodesDraggable={editMode}
        nodesConnectable={editMode}
        elementsSelectable={true}
        selectionMode={SelectionMode.Partial}
        selectionOnDrag={true}
        panOnDrag={!editMode}
        zoomOnScroll={true}
        defaultEdgeOptions={{
          style: { strokeWidth: 1.5 },
          animated: false,
        }}
      >
        <Controls />
        <MiniMap
          nodeStrokeColor={(node) => (node.data as { color?: string })?.color || '#888'}
          nodeColor={(node) => (node.data as { color?: string })?.color || '#fff'}
          nodeBorderRadius={4}
          pannable
          zoomable
        />
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} color="#e0e0e0" />

        {/* Search and Filter Panel */}
        <Panel position="top-left">
          <Box sx={{
            backgroundColor: 'white',
            p: 2,
            borderRadius: '4px',
            border: '1px solid #d0d5dd',
            maxWidth: 340,
          }}>
            {/* Search */}
            <TextField
              size="small"
              placeholder="Search entities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              fullWidth
              sx={{ mb: 1.5 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search size={16} color="#667085" />
                  </InputAdornment>
                ),
                sx: { fontSize: 13, height: 34 },
              }}
            />

            {/* Problems filter */}
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              mb: 1.5,
              p: 1,
              backgroundColor: showProblemsOnly ? '#fef3f2' : '#f9fafb',
              borderRadius: '4px',
              border: `1px solid ${showProblemsOnly ? '#fecaca' : '#e5e7eb'}`,
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <AlertTriangle size={14} color={showProblemsOnly ? '#dc2626' : '#667085'} />
                <Typography sx={{ fontSize: 12, color: showProblemsOnly ? '#dc2626' : '#344054' }}>
                  Show problems only
                </Typography>
                {problemCounts.high > 0 && (
                  <Chip
                    size="small"
                    label={problemCounts.high}
                    sx={{
                      height: 18,
                      fontSize: 10,
                      backgroundColor: '#dc2626',
                      color: 'white'
                    }}
                  />
                )}
              </Box>
              <Switch
                size="small"
                checked={showProblemsOnly}
                onChange={(e) => setShowProblemsOnly(e.target.checked)}
              />
            </Box>

            {/* Entity visibility */}
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, fontSize: 12 }}>
              Entity visibility
            </Typography>
            <ToggleButtonGroup
              value={visibleEntities}
              onChange={handleVisibilityChange}
              aria-label="entity visibility"
              size="small"
              sx={{ flexWrap: 'wrap', gap: 0.5 }}
            >
              <ToggleButton value="useCases" sx={{ fontSize: 11, py: 0.5 }}>
                Use cases ({entityCounts?.useCases || 0})
              </ToggleButton>
              <ToggleButton value="models" sx={{ fontSize: 11, py: 0.5 }}>
                Models ({entityCounts?.models || 0})
              </ToggleButton>
              <ToggleButton value="vendors" sx={{ fontSize: 11, py: 0.5 }}>
                Vendors ({entityCounts?.vendors || 0})
              </ToggleButton>
              <ToggleButton value="risks" sx={{ fontSize: 11, py: 0.5 }}>
                Risks ({entityCounts?.risks || 0})
              </ToggleButton>
              <ToggleButton value="controls" sx={{ fontSize: 11, py: 0.5 }}>
                Controls ({entityCounts?.controls || 0})
              </ToggleButton>
              <ToggleButton value="evidence" sx={{ fontSize: 11, py: 0.5 }}>
                Evidence ({entityCounts?.evidence || 0})
              </ToggleButton>
              <ToggleButton value="frameworks" sx={{ fontSize: 11, py: 0.5 }}>
                Frameworks ({entityCounts?.frameworks || 0})
              </ToggleButton>
            </ToggleButtonGroup>

            {/* Edit mode toggle */}
            <MuiDivider sx={{ my: 1.5 }} />
            <Button
              variant={editMode ? 'contained' : 'outlined'}
              size="small"
              fullWidth
              startIcon={editMode ? <Eye size={14} /> : <Edit3 size={14} />}
              onClick={() => setEditMode(!editMode)}
              sx={{
                textTransform: 'none',
                height: 34,
                fontSize: 12,
                backgroundColor: editMode ? '#13715B' : 'transparent',
                borderColor: '#d0d5dd',
                color: editMode ? 'white' : '#344054',
                '&:hover': {
                  backgroundColor: editMode ? '#0f5a48' : '#f9fafb',
                  borderColor: '#9ca3af',
                },
              }}
            >
              {editMode ? 'Exit edit mode' : 'Edit mode'}
            </Button>
          </Box>
        </Panel>

        {/* Legend and interaction hints */}
        <Panel position="top-right">
          <Box sx={{
            backgroundColor: 'white',
            p: 2,
            borderRadius: '4px',
            border: '1px solid #d0d5dd',
            marginRight: selectedEntity ? '370px' : 0,
            transition: 'margin-right 0.3s ease',
          }}>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, fontSize: 12 }}>
              Legend
            </Typography>
            <Stack spacing={0.5}>
              {Object.entries(entityLabels).map(([key, label]) => (
                <Chip
                  key={key}
                  size="small"
                  label={label}
                  sx={{
                    bgcolor: entityColors[key as EntityType],
                    color: 'white',
                    fontSize: 11
                  }}
                />
              ))}
            </Stack>
            <MuiDivider sx={{ my: 1.5 }} />
            <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 600, fontSize: 11 }}>
              Interactions
            </Typography>
            <Stack spacing={0.25}>
              <Typography sx={{ fontSize: 10, color: '#667085' }}>
                <b>Click</b> - View details
              </Typography>
              <Typography sx={{ fontSize: 10, color: '#667085' }}>
                <b>Right-click</b> - Context menu
              </Typography>
              <Typography sx={{ fontSize: 10, color: '#667085' }}>
                <b>Ctrl+click</b> - Find path
              </Typography>
              <Typography sx={{ fontSize: 10, color: '#667085' }}>
                <b>Shift+click</b> - Multi-select
              </Typography>
              <Typography sx={{ fontSize: 10, color: '#667085' }}>
                <b>Drag select</b> - Lasso select
              </Typography>
            </Stack>
          </Box>
        </Panel>

        {/* Path highlighting indicator */}
        {(highlightedPath.length > 0 || pathStartNode) && (
          <Panel position="bottom-center">
            <Box sx={{
              backgroundColor: 'white',
              p: 1.5,
              borderRadius: '4px',
              border: '1px solid #13715B',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
            }}>
              <Link2 size={16} color="#13715B" />
              <Typography sx={{ fontSize: 12, color: '#344054' }}>
                {pathStartNode && highlightedPath.length === 1
                  ? 'Ctrl+click another node to show path'
                  : `Path: ${highlightedPath.length} nodes connected`}
              </Typography>
              <Button
                size="small"
                onClick={handleClearPath}
                sx={{ minWidth: 'auto', p: 0.5, color: '#667085' }}
              >
                <X size={14} />
              </Button>
            </Box>
          </Panel>
        )}

        {/* Bulk actions toolbar */}
        {selectedNodes.size > 0 && (
          <Panel position="bottom-left">
            <Box sx={{
              backgroundColor: 'white',
              p: 1.5,
              borderRadius: '4px',
              border: '1px solid #d0d5dd',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}>
              <Chip
                size="small"
                label={`${selectedNodes.size} selected`}
                sx={{ backgroundColor: '#13715B', color: 'white', fontSize: 11 }}
              />
              <Button
                size="small"
                startIcon={<Users size={14} />}
                sx={{ textTransform: 'none', fontSize: 11, color: '#344054' }}
                onClick={() => {
                  // TODO: Implement assign owner
                  console.log('Assign owner to:', Array.from(selectedNodes));
                }}
              >
                Assign owner
              </Button>
              <Button
                size="small"
                startIcon={<Download size={14} />}
                sx={{ textTransform: 'none', fontSize: 11, color: '#344054' }}
                onClick={() => {
                  // Export selected entities data (filter out undefined)
                  const selectedData = Array.from(selectedNodes)
                    .map(id => entityLookup.get(id))
                    .filter((data): data is Record<string, unknown> => data !== undefined);
                  // Create downloadable JSON
                  const blob = new Blob([JSON.stringify(selectedData, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'selected-entities.json';
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Export
              </Button>
              <Button
                size="small"
                onClick={handleClearSelection}
                sx={{ minWidth: 'auto', p: 0.5, color: '#667085' }}
              >
                <X size={14} />
              </Button>
            </Box>
          </Panel>
        )}
      </ReactFlow>

      {/* Context Menu */}
      <Menu
        open={contextMenu !== null}
        onClose={handleCloseContextMenu}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null
            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
            : undefined
        }
      >
        <MenuItem onClick={handleViewDetails} sx={{ fontSize: 13 }}>
          <Eye size={14} style={{ marginRight: 8 }} />
          View details
        </MenuItem>
        <MenuItem onClick={handleShowConnections} sx={{ fontSize: 13 }}>
          <Link2 size={14} style={{ marginRight: 8 }} />
          Show connections
        </MenuItem>
        {editMode && (
          <MenuItem
            onClick={() => {
              // TODO: Implement edit entity
              console.log('Edit:', contextMenu?.nodeId);
              setContextMenu(null);
            }}
            sx={{ fontSize: 13 }}
          >
            <Edit3 size={14} style={{ marginRight: 8 }} />
            Edit
          </MenuItem>
        )}
      </Menu>

      {/* Detail Sidebar */}
      <DetailSidebar
        entity={selectedEntity}
        onClose={handleCloseSidebar}
        onNavigateToEntity={handleNavigateToEntity}
      />
    </Box>
  );
};

// Wrap with ReactFlowProvider for useReactFlow hook
const EntityGraph: React.FC = () => {
  return (
    <ReactFlowProvider>
      <EntityGraphInner />
    </ReactFlowProvider>
  );
};

export default EntityGraph;
