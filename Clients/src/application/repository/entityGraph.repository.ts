import { apiServices } from "../../infrastructure/api/networkServices";

export interface EntityGraphData {
  useCases: Array<{
    id: number;
    uc_id?: string;
    project_title: string;
    owner: number;
    review_date?: string;
    created_at?: string;
  }>;
  models: Array<{
    id: number;
    provider: string;
    model: string;
    status: string;
    projects: number[];
    frameworks: number[];
    owner?: number;
    created_at?: string;
  }>;
  risks: Array<{
    id: number;
    risk_name: string;
    risk_level: string;
    model_id: number | null;
    project_id?: number;
    vendor_id?: number;
    source: 'model' | 'project' | 'vendor';
    created_at?: string;
  }>;
  vendors: Array<{
    id: number;
    vendor_name: string;
    review_status: string;
    risk_level?: string;
    projects?: number[];
    owner?: number;
    created_at?: string;
  }>;
  controls: Array<{
    id: number;
    title: string;
    status?: string;
    control_category_id?: number;
    project_id?: number;
    created_at?: string;
  }>;
  evidence: Array<{
    id: number;
    name: string;
    file_type?: string;
    uploaded_at?: string;
    control_id?: number;
    project_id?: number;
    created_at?: string;
  }>;
  frameworks: Array<{
    id: number;
    name: string;
  }>;
}

// Callback for tracking loading progress
type ProgressCallback = (loaded: number, total: number) => void;

export async function fetchEntityGraphData(onProgress?: ProgressCallback): Promise<EntityGraphData> {
  const endpoints = [
    { name: 'useCases', url: "/projects" },
    { name: 'models', url: "/modelInventory" },
    { name: 'modelRisks', url: "/modelRisks" },
    { name: 'vendors', url: "/vendors" },
    { name: 'vendorRisks', url: "/vendorRisks/all" },
    { name: 'projectRisks', url: "/projectRisks" },
    { name: 'controls', url: "/controls" },
    { name: 'evidence', url: "/evidenceHub" },
    { name: 'frameworks', url: "/frameworks" },
  ];

  const total = endpoints.length;
  let loaded = 0;

  // Extract data from responses - handle both {data: []} and {data: {data: []}} formats
  const extractData = (res: { data: unknown }): unknown[] => {
    const data = res.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object' && 'data' in data && Array.isArray((data as { data: unknown[] }).data)) {
      return (data as { data: unknown[] }).data;
    }
    return [];
  };

  // Fetch with progress tracking
  const fetchWithProgress = async (url: string) => {
    const result = await apiServices.get(url).catch(() => ({ data: { data: [] } }));
    loaded++;
    onProgress?.(loaded, total);
    return result;
  };

  const [
    useCasesRes,
    modelsRes,
    modelRisksRes,
    vendorsRes,
    vendorRisksRes,
    projectRisksRes,
    controlsRes,
    evidenceRes,
    frameworksRes,
  ] = await Promise.all(endpoints.map(e => fetchWithProgress(e.url)));

  // Combine all risks into unified array with source indicator
  const modelRisks = extractData(modelRisksRes) as Array<{ id: number; risk_name: string; risk_level: string; model_id: number | null }>;
  const projectRisks = extractData(projectRisksRes) as Array<{ id: number; risk_name: string; current_risk_level: string; project_id: number }>;
  const vendorRisks = extractData(vendorRisksRes) as Array<{ risk_id: number; risk_description: string; risk_severity: string; vendor_id: number }>;

  const combinedRisks: EntityGraphData['risks'] = [
    ...modelRisks.map(r => ({
      id: r.id,
      risk_name: r.risk_name,
      risk_level: r.risk_level,
      model_id: r.model_id,
      source: 'model' as const,
    })),
    ...projectRisks.map(r => ({
      id: r.id + 100000, // Offset to avoid ID collision
      risk_name: r.risk_name,
      risk_level: r.current_risk_level,
      model_id: null,
      project_id: r.project_id,
      source: 'project' as const,
    })),
    ...vendorRisks.map(r => ({
      id: r.risk_id + 200000, // Offset to avoid ID collision
      risk_name: r.risk_description?.substring(0, 50) || 'Vendor Risk',
      risk_level: r.risk_severity,
      model_id: null,
      vendor_id: r.vendor_id,
      source: 'vendor' as const,
    })),
  ];

  return {
    useCases: extractData(useCasesRes) as EntityGraphData['useCases'],
    models: extractData(modelsRes) as EntityGraphData['models'],
    risks: combinedRisks,
    vendors: extractData(vendorsRes) as EntityGraphData['vendors'],
    controls: extractData(controlsRes) as EntityGraphData['controls'],
    evidence: extractData(evidenceRes) as EntityGraphData['evidence'],
    frameworks: extractData(frameworksRes) as EntityGraphData['frameworks'],
  };
}
