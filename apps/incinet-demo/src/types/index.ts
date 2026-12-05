export type Role = 'admin' | 'operador' | 'consulta' | 'proveedor_externo';
export type Severity = 'baja' | 'media' | 'alta' | 'critica';
export type IncidentStatus = 'activa' | 'pospuesta' | 'pendiente_validacion' | 'cerrada';
export type IncidentDomain = 'cis' | 'seguridad' | 'pci' | 'inmobiliario';
export type MaintenanceType = 'correctivo' | 'preventivo';
export type WorkOrderStatus = 'asignada' | 'en_curso' | 'completada';

export interface Company {
  id: string;
  name: string;
  isInternal: boolean;
  deletedAt?: string | null;
}

export interface Building {
  id: string;
  name: string;
  address?: string | null;
  region?: string | null;
  floors: string[];
  latitude?: number | null;
  longitude?: number | null;
  deletedAt?: string | null;
  closedAt?: string | null;
    createdAt: string;
  _count?: { incidents: number; userBuildings: number };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  companyId: string;
  company?: Company;
  userBuildings?: { building: Building }[];
  deletedAt?: string | null;
  closedAt?: string | null;
    createdAt: string;
}

export interface WorkOrder {
  id: string;
  incidentId: string;
  companyId: string;
  company?: Company;
  assignedUserId?: string | null;
  status: WorkOrderStatus;
  notes?: string | null;
  closedAt?: string | null;
    createdAt: string;
}

export interface IncidentAction {
  id: string;
  incidentId: string;
  userId: string;
  user?: { name: string; role: Role };
  text: string;
  visibleToExternal: boolean;
  closedAt?: string | null;
    createdAt: string;
}

export interface Incident {
  id: string;
  code?: string | null;
  buildingId: string;
  building?: Building;
  assetId?: string | null;
  domain: IncidentDomain;
  maintenanceType: MaintenanceType;
  type: string;
  severity: Severity;
  status: IncidentStatus;
  symptomText: string;
  rootCause?: string | null;
  affectedAt: string;
  floor?: string | null;
  element?: string | null;
  externalReference?: string | null;
  slaDeadline?: string | null;
  slaNotifiedAt?: string | null;
  createdBy: string;
  creator?: { id: string; name: string; email: string };
  closedAt?: string | null;
    createdAt: string;
  updatedAt: string;
  actions?: IncidentAction[];
  workOrders?: WorkOrder[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface IncidentCatalog {
  provinces: {
    name: string;
    buildings: Building[];
  }[];
  floors: string[];
  elements: string[];
  companies: { id: string; name: string }[];
}

export interface IncidentFilters {
  types?: string[];
  type?: string;
  statuses?: IncidentStatus[];
  severities?: Severity[];
  maintenanceTypes?: MaintenanceType[];
  domain?: string;
  province?: string;
  buildingId?: string;
  startDate?: string;
  endDate?: string;
  updatedStartDate?: string;
  updatedEndDate?: string;
  timeExceeded?: boolean | string;
  search?: string;
  page?: number;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: Role;
    companyId: string;
    closedAt?: string | null;
    createdAt: string;
  };
}

export interface DashboardKPIs {
  openIncidents: number;
  closedToday: number;
  slaBreached: number;
  avgResolutionHours?: number | null;
  totalActive: number;
  totalClosed: number;
  totalPending: number;
  slaBreaches: number;
  criticalActive: number;
  byStatus: { status: string; count: number; name?: string; value?: number }[];
  bySeverity: { severity: string; count: number; name?: string; value?: number }[];
  byDomain?: { domain: string; count: number }[];
  byBuilding: { buildingId: string; name: string; count: number }[];
  recentIncidents?: Incident[];
  preventiveStats?: {
    total: number;
    pending: number;
    completed: number;
    complianceRate: number;
  };
}




export interface IncidentAttachment {
  id: string;
  incidentId: string;
  filename: string;
  sha256: string;
  sizeBytes: number;
  mimeType?: string;
  url?: string;
  uploadedBy?: string;
  closedAt?: string | null;
    createdAt: string;
}




