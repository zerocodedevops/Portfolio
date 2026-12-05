import { useSearch } from '@tanstack/react-router';
import { useState, useCallback, useMemo, useEffect } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Search,
  RotateCcw,
  Plus,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  FileSpreadsheet,
  Bell,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  GripVertical,
  MapPin,
} from 'lucide-react';

import { incidentsApi } from '../api/incidents';
import { useAuthStore } from '../store/auth.store';
import { Button } from '../components/ui/Button';
import { StatusBadge, SlaBadge, SymptomTypeBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/PageLoader';
import { IncidentDetailDrawer } from '../components/IncidentDetailDrawer';
import { NewIncidentModal } from '../components/NewIncidentModal';
import { IncidentFilterModal } from '../components/IncidentFilterModal';
import { useIncidentEvents } from '../hooks/useIncidentEvents';
import { useResizableAndReorderableColumns, type ColumnDef } from '../components/ui/useResizableAndReorderableColumns';
import type { Incident, IncidentFilters, IncidentStatus, Severity } from '../types';



export function IncidentsPage() {
  const queryClient = useQueryClient();
  useIncidentEvents();
  const currentUser = useAuthStore((s) => s.user);
  const isAdmin = currentUser?.role === 'admin';

  const reopenMutation = useMutation({
    mutationFn: (id: string) => incidentsApi.reopen(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const canReopen = (inc: import('../types').Incident) => {
    if (!isAdmin) return false;
    if (inc.status !== 'cerrada') return false;
    const closeDateStr = inc.closedAt || inc.updatedAt;
    if (!closeDateStr) return false;
    const elapsed = Date.now() - new Date(closeDateStr).getTime();
    return elapsed < 48 * 60 * 60 * 1000;
  };

  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [pushAllowed, setPushAllowed] = useState(false);

  // Escucha cambios en search params del router para actualizar filtros en tiempo real
  const routeSearch = useSearch({ strict: false }) as Record<string, string | string[] | boolean | undefined>;

  const [filters, setFilters] = useState<IncidentFilters>({
    page: 1,
    limit: 25,
    maintenanceTypes: ['correctivo'],
    statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
    orderBy: 'createdAt',
    orderDirection: 'desc',
  });

  useEffect(() => {
    const next: IncidentFilters = {
      page: 1,
      limit: 25,
      maintenanceTypes: ['correctivo'],
      orderBy: 'createdAt',
      orderDirection: 'desc',
    };

    if (routeSearch.statuses) {
      next.statuses = Array.isArray(routeSearch.statuses) ? (routeSearch.statuses as IncidentStatus[]) : [routeSearch.statuses as IncidentStatus];
    } else if (routeSearch.status) {
      next.statuses = [routeSearch.status as IncidentStatus];
    } else {
      // Por defecto no mostrar cerradas (solo operativas)
      next.statuses = ['activa', 'pospuesta', 'pendiente_validacion'];
    }

    if (routeSearch.severities) {
      next.severities = Array.isArray(routeSearch.severities) ? (routeSearch.severities as Severity[]) : [routeSearch.severities as Severity];
    } else if (routeSearch.severity) {
      next.severities = [routeSearch.severity as Severity];
    }

    if (routeSearch.types) {
      next.types = Array.isArray(routeSearch.types) ? (routeSearch.types as string[]) : [String(routeSearch.types)];
    } else if (routeSearch.type) {
      next.types = [String(routeSearch.type)];
    }

    if (routeSearch.updatedStartDate) {
      next.updatedStartDate = String(routeSearch.updatedStartDate);
    }
    if (routeSearch.updatedEndDate) {
      next.updatedEndDate = String(routeSearch.updatedEndDate);
    }
    if (routeSearch.domain) {
      next.domain = String(routeSearch.domain);
    }

    if (routeSearch.timeExceeded === 'true' || routeSearch.timeExceeded === true) {
      next.timeExceeded = true;
    }

    setFilters(next);
  }, [routeSearch]);
  const [search, setSearch] = useState('');

  const { data: catalog } = useQuery({
    queryKey: ['incident-catalog'],
    queryFn: () => incidentsApi.getCatalog(),
  });

  const provincesList = useMemo(() => {
    return (catalog?.provinces?.map((p) => p.name).filter(Boolean) || []).sort();
  }, [catalog?.provinces]);

  const queryFilters = { ...filters, search: search.trim() || undefined };

  const { data: result, isLoading, isFetching } = useQuery({
    queryKey: ['incidents', queryFilters],
    queryFn: () => incidentsApi.list(queryFilters),
    placeholderData: (prev) => prev,
    refetchInterval: 30000,
  });

  const incidents = result?.data || [];
  const total = result?.total || 0;
  const totalPages = result?.totalPages || 1;
  const currentPage = result?.page || 1;
  const limit = filters.limit || 25;

  const handleSort = useCallback((field: string) => {
    setFilters((f) => ({
      ...f,
      orderBy: field,
      orderDirection: f.orderBy === field && f.orderDirection === 'desc' ? 'asc' : 'desc',
      page: 1,
    }));
  }, []);

  const SortIcon = ({ field }: { field: string }) => {
    if (filters.orderBy !== field) return <ArrowUpDown size={13} className="opacity-30" />;
    return filters.orderDirection === 'desc'
      ? <ArrowDown size={13} className="text-[#3B82C4]" />
      : <ArrowUp size={13} className="text-[#3B82C4]" />;
  };

  const requestPushPermission = async () => {
    const perm = pushAllowed ? "denied" : "granted";
    setPushAllowed(perm === 'granted');
  };

  const activeFilterCount = Object.keys(filters).filter((k) => {
    if (k === 'page' || k === 'limit' || k === 'orderBy' || k === 'orderDirection' || k === 'maintenanceTypes') return false;
    const val = (filters as Record<string, unknown>)[k];
    if (k === 'statuses' && Array.isArray(val)) {
      const isDefault = val.length === 3 && val.includes('activa') && val.includes('pospuesta') && val.includes('pendiente_validacion');
      return !isDefault;
    }
    if (Array.isArray(val)) return val.length > 0;
    return val !== undefined && val !== null && val !== '';
  }).length + (search.trim() ? 1 : 0);

  const handleExportExcel = async () => {
    const exportFilters: IncidentFilters = { ...filters, search: search.trim() || undefined };
    const { page: _p, limit: _l, ...exportOnly } = exportFilters;
    await incidentsApi.exportExcel(exportOnly);
  };

  // Definición de columnas reordenables y redimensionables
  const initialColumns = useMemo<ColumnDef<Incident>[]>(() => [
    {
      id: 'code',
      label: 'Nº Incidencia',
      field: 'code',
      defaultWidth: 160,
      minWidth: 110,
      render: (inc) => (
        <span className="font-mono font-semibold text-[#3B82C4] whitespace-nowrap block truncate">
          {inc.code || `INC-${inc.id.split('-')[0]}`}
        </span>
      ),
    },
    {
      id: 'building',
      label: 'Edificio / Inmueble',
      field: 'building',
      defaultWidth: 220,
      minWidth: 130,
      render: (inc) => (
        <span className="font-medium text-[#E4E6EB] block truncate" title={inc.building?.name || ''}>
          {inc.building?.name || '-'}
        </span>
      ),
    },
    
    {
      id: 'type',
      label: 'Síntoma',
      field: 'type',
      defaultWidth: 120,
      minWidth: 90,
      render: (inc) => <SymptomTypeBadge type={inc.type} />,
    },
    { id: 'severity', label: 'Severidad', field: 'severity', defaultWidth: 130, minWidth: 100, render: (inc) => <SlaBadge severity={inc.severity} /> },
    {
      id: 'slaStatus',
      label: 'Estado SLA',
      field: 'slaDeadline',
      defaultWidth: 140,
      minWidth: 110,
      render: (inc) => {
        if (!inc.slaDeadline || inc.status === 'cerrada') {
          return <span className="text-[11px] text-[#55596B] font-mono">-</span>;
        }
        const deadline = new Date(inc.slaDeadline).getTime();
        const now = Date.now();
        const diffMs = deadline - now;
        const isBreached = diffMs <= 0;
        const isUrgent = !isBreached && diffMs < 2 * 3600 * 1000;

        const absMs = Math.abs(diffMs);
        const totalHours = Math.round(absMs / (1000 * 60 * 60));
        const timeFormatted = `${Math.max(1, totalHours)}h`;

        if (isBreached) {
          return (
            <span 
              title={`Plazo excedido por ${timeFormatted}`}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-[#DC4C3E]/15 text-[#DC4C3E] border border-[#DC4C3E]/30 animate-pulse whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#DC4C3E]" />
              +{timeFormatted}
            </span>
          );
        }
        if (isUrgent) {
          return (
            <span 
              title={`Tiempo restante de SLA: ${timeFormatted}`}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-[#E5A83B]/15 text-[#E5A83B] border border-[#E5A83B]/30 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#E5A83B]" />
              {timeFormatted} restantes
            </span>
          );
        }
        return (
          <span 
            title={`Tiempo restante de SLA: ${timeFormatted}`}
            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-[#4C9A6A]/15 text-[#4C9A6A] border border-[#4C9A6A]/30 whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#4C9A6A]" />
            {timeFormatted} restantes
          </span>
        );
      },
    },
    {
      id: 'status',
      label: 'Estado',
      field: 'status',
      defaultWidth: 140,
      minWidth: 110,
      render: (inc) => <StatusBadge status={inc.status} />,
    },
    {
      id: 'element',
      label: 'Elemento Afectado',
      field: 'element',
      defaultWidth: 190,
      minWidth: 120,
      render: (inc) => (
        <span className="text-[#8B8FA8] block truncate" title={inc.element || '-'}>
          {inc.element || '-'}
        </span>
      ),
    },

    {
      id: 'affectedAt',
      label: 'Fecha Afectación',
      field: 'affectedAt',
      defaultWidth: 150,
      minWidth: 120,
      render: (inc) => (
        <span className="font-mono text-[#8B8FA8] text-[11px] whitespace-nowrap">
          {format(new Date(inc.affectedAt), 'dd/MM/yyyy HH:mm', { locale: es })}
        </span>
      ),
    },
    {
      id: 'domain',
      label: 'Responsable',
      field: 'domain',
      defaultWidth: 140,
      minWidth: 100,
      render: (inc) => {
        const domainLabels: Record<string, string> = {
          cis: 'CIS', seguridad: 'Seguridad', pci: 'PCI',
          inmobiliario: 'Inmobiliario', mantenimiento: 'Mantenimiento',
        };
        const domainColors: Record<string, string> = {
          cis: '#06B6D4', seguridad: '#8B5CF6', pci: '#10B981',
          inmobiliario: '#F59E0B', mantenimiento: '#EC4899',
        };
        const color = domainColors[inc.domain] || '#8B8FA8';
        return (
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{ backgroundColor: color + '20', color, border: `1px solid ${color}40` }}
          >
            {domainLabels[inc.domain] || inc.domain}
          </span>
        );
      },
    },
    {
      id: 'actions',
      label: '',
      field: undefined,
      defaultWidth: 100,
      minWidth: 80,
      render: (inc) => canReopen(inc) ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            reopenMutation.mutate(inc.id);
          }}
          disabled={reopenMutation.isPending}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 hover:bg-[#10B981]/25 transition-colors disabled:opacity-50"
          title="Reabrir incidencia (solo disponible 48h tras el cierre)"
        >
          <RotateCcw size={11} />
          Reabrir
        </button>
      ) : null,
    },
  ], [isAdmin]);

  const {
    columns,
    widths,
    draggedColId,
    dragOverColId,
    startResizing,
    handleDragStart,
    handleDragOver,
    handleDrop,
  } = useResizableAndReorderableColumns<Incident>('incidents_table', initialColumns);

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#E4E6EB]">Gestión de Incidencias Operativas</h1>
          <p className="text-xs text-[#8B8FA8] mt-0.5">
            {total > 0 ? `${total} incidencias registradas${activeFilterCount > 0 ? ` (${activeFilterCount} filtros activos)` : ''}` : 'Sin incidencias registradas'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!pushAllowed && (
            <button
              onClick={requestPushPermission}
              title="Activar alertas push de escritorio para alarmas en vivo"
              className="p-2 bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] rounded-xl text-[#8B8FA8] hover:text-[#E5A83B] transition-colors"
            >
              <Bell size={17} />
            </button>
          )}
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ['incidents'] })}
            title="Refrescar"
            className="p-2 bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] rounded-xl text-[#8B8FA8] hover:text-[#E4E6EB] transition-colors"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
          </button>
          <Button
            variant="secondary"
            onClick={() => setIsFilterModalOpen(true)}
            className="flex items-center gap-2"
          >
            <SlidersHorizontal size={15} />
            Filtrar
            {activeFilterCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-[#3B82C4] text-white rounded-full text-[10px] font-bold leading-none">
                {activeFilterCount}
              </span>
            )}
          </Button>
          <Button variant="secondary" onClick={handleExportExcel} className="flex items-center gap-2">
            <FileSpreadsheet size={15} /> Exportar Excel
          </Button>
          <Button
            variant="secondary"
            onClick={() => incidentsApi.exportExecutiveReport()}
            className="flex items-center gap-2"
          >
            <Download size={15} /> Informe PDF
          </Button>
          <Button variant="primary" onClick={() => setIsNewModalOpen(true)} className="flex items-center gap-2">
            <Plus size={15} /> Nueva Incidencia
          </Button>
        </div>
      </div>

            {/* Barra de Búsqueda y Filtro Rápido de Provincia */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[280px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#55596B]" />
          <input
            id="incident-search"
            name="search"
            type="text"
            placeholder="Buscar por código, edificio, elemento o síntoma..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setFilters((f) => ({ ...f, page: 1 })); }}
            className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4] transition-colors"
          />
        </div>

        {/* Desplegable de Provincia */}
        <div className="flex items-center gap-2 bg-[#1E2126] border border-[#2A2D35] rounded-xl px-3 py-2 text-sm text-[#E4E6EB] focus-within:border-[#3B82C4] transition-colors">
          <MapPin size={15} className="text-[#3B82C4] shrink-0" />
          <select
            value={filters.province || ''}
            onChange={(e) => {
              const val = e.target.value || undefined;
              setFilters((f) => ({ ...f, province: val, buildingId: undefined, page: 1 }));
            }}
            className="bg-transparent text-xs md:text-sm text-[#E4E6EB] focus:outline-none cursor-pointer pr-2"
          >
            <option value="" className="bg-[#1E2126] text-[#8B8FA8]">Todas las Provincias</option>
            {provincesList.map((p) => (
              <option key={p} value={p} className="bg-[#1E2126] text-[#E4E6EB]">
                {p}
              </option>
            ))}
          </select>
          {filters.province && (
            <button
              onClick={() => setFilters((f) => ({ ...f, province: undefined, buildingId: undefined, page: 1 }))}
              className="text-[#8B8FA8] hover:text-[#DC4C3E] text-xs px-1 font-bold cursor-pointer"
              title="Limpiar filtro de provincia"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Tabla con Columnas Ajustables y Arrastrables */}
      <div className="flex-1 overflow-auto rounded-2xl border border-[#2A2D35] bg-[#1E2126] shadow-xl">
        {isLoading ? (
          <PageLoader />
        ) : incidents.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-12 text-[#55596B]">
            <FileSpreadsheet size={48} className="mb-3 opacity-30" />
            <p className="font-semibold text-[#8B8FA8]">Sin incidencias para los filtros seleccionados</p>
            <p className="text-xs mt-1">Prueba a limpiar los filtros o cambia los criterios de búsqueda.</p>
          </div>
        ) : (
          <table className="text-left text-xs border-collapse table-fixed w-max min-w-full">
            <thead className="sticky top-0 z-10 bg-[#14161A] border-b border-[#2A2D35]">
              <tr>
                {columns.map((col) => {
                  const isDragging = draggedColId === col.id;
                  const isOver = dragOverColId === col.id;
                  const colWidth = widths[col.id] || col.defaultWidth;

                  return (
                    <th
                      key={col.id}
                      draggable
                      onDragStart={(e) => { e.dataTransfer.setData('text/plain', col.id); e.dataTransfer.effectAllowed = 'move'; handleDragStart(col.id); }}
                      onDragEnter={(e) => e.preventDefault()}
                      onDragOver={(e) => handleDragOver(e, col.id)}
                      onDrop={(e) => { e.preventDefault(); handleDrop(col.id); }}
                      style={{ width: `${colWidth}px`, minWidth: `${col.minWidth || 60}px` }}
                      className={`relative py-3 px-3.5 text-[10px] font-bold uppercase tracking-wider text-[#8B8FA8] select-none transition-colors group ${
                        isDragging ? 'opacity-40 bg-[#252830]' : ''
                      } ${isOver ? 'border-l-2 border-l-[#3B82C4] bg-[#3B82C4]/10' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-1 overflow-hidden pr-2">
                        <div
                          onClick={col.field ? () => handleSort(col.field!) : undefined}
                          className={`flex items-center gap-1.5 truncate ${col.field ? 'cursor-pointer hover:text-[#E4E6EB]' : ''}`}
                          title="Arrastra para reordenar columna o haz clic para ordenar"
                        >
                          <GripVertical size={12} className="text-[#55596B] opacity-0 group-hover:opacity-100 cursor-grab shrink-0 transition-opacity" />
                          <span className="truncate">{col.label}</span>
                          {col.field && <SortIcon field={col.field} />}
                        </div>
                      </div>

                      {/* Control de Redimensionado por Arrastre */}
                      <div
                        onMouseDown={(e) => startResizing(col.id, e)}
                        className="absolute right-0 top-0 bottom-0 w-2 cursor-col-resize hover:bg-[#3B82C4] transition-colors z-20"
                        title="Arrastra para ajustar el ancho de la columna"
                      />
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2D35]">
              {incidents.map((inc) => (
                <tr
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`cursor-pointer hover:bg-[#252830] transition-colors ${
                    inc.severity === 'critica' && inc.status === 'activa' ? 'border-l-2 border-l-[#DC4C3E]' : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      style={{ width: `${widths[col.id] || col.defaultWidth}px` }}
                      className="py-3 px-3.5 overflow-hidden"
                    >
                      {col.render(inc)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Paginación */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-xs text-[#8B8FA8]">
        <div className="flex items-center gap-2">
          <span>Filas por página:</span>
          <select
            value={limit}
            onChange={(e) => setFilters((f) => ({ ...f, limit: Number(e.target.value), page: 1 }))}
            className="bg-[#1E2126] border border-[#2A2D35] rounded-lg px-2 py-1 text-xs text-[#E4E6EB] focus:outline-none"
          >
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
          <span className="ml-2">
            Mostrando {total === 0 ? 0 : (currentPage - 1) * limit + 1} - {Math.min(currentPage * limit, total)} de {total}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, currentPage - 1) }))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-lg border border-[#2A2D35] bg-[#1E2126] text-[#E4E6EB] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#252830]"
          >
            <ChevronLeft size={16} />
          </button>
          <span>Página {currentPage} de {totalPages}</span>
          <button
            onClick={() => setFilters((f) => ({ ...f, page: Math.min(totalPages, currentPage + 1) }))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-lg border border-[#2A2D35] bg-[#1E2126] text-[#E4E6EB] disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#252830]"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <IncidentDetailDrawer incidentId={selectedIncident?.id ?? null} onClose={() => setSelectedIncident(null)} />
      <NewIncidentModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} defaultMaintenanceType="correctivo" />
      <IncidentFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onApply={(f) => setFilters((prev) => ({ ...prev, ...f, page: 1, maintenanceTypes: ['correctivo'] }))}
        provinces={catalog?.provinces.map((p) => p.name) || []}
        buildings={catalog?.provinces.flatMap((p) => p.buildings.map(b => ({ id: b.id, name: b.name, region: b.region ?? null }))) || []}
      />
    </div>
  );
}













