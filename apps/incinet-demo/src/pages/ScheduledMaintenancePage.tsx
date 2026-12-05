import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Search,
  Plus,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  FileSpreadsheet,
  Calendar,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  GripVertical,
} from 'lucide-react';

import { incidentsApi } from '../api/incidents';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import { PageLoader } from '../components/ui/PageLoader';
import { IncidentDetailDrawer } from '../components/IncidentDetailDrawer';
import { NewIncidentModal } from '../components/NewIncidentModal';
import { IncidentFilterModal } from '../components/IncidentFilterModal';
import { useIncidentEvents } from '../hooks/useIncidentEvents';
import { useResizableAndReorderableColumns, type ColumnDef } from '../components/ui/useResizableAndReorderableColumns';
import type { Incident, IncidentFilters } from '../types';

export function ScheduledMaintenancePage() {
  const queryClient = useQueryClient();
  useIncidentEvents();

  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  const [filters, setFilters] = useState<IncidentFilters>({
    page: 1,
    limit: 25,
    maintenanceTypes: ['preventivo'],
    statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
    orderBy: 'affectedAt',
    orderDirection: 'desc',
  });
  const [search, setSearch] = useState('');

  const { data: catalog } = useQuery({
    queryKey: ['incident-catalog'],
    queryFn: () => incidentsApi.getCatalog(),
  });

  const queryFilters = { ...filters, search: search.trim() || undefined };

  const { data: result, isLoading, isFetching } = useQuery({
    queryKey: ['scheduled-maintenance', queryFilters],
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

  const isDefaultStatuses =
    filters.statuses &&
    filters.statuses.length === 3 &&
    filters.statuses.includes('activa') &&
    filters.statuses.includes('pospuesta') &&
    filters.statuses.includes('pendiente_validacion');

  const activeFilterCount = Object.keys(filters).filter((k) => {
    if (k === 'page' || k === 'limit' || k === 'orderBy' || k === 'orderDirection' || k === 'maintenanceTypes') return false;
    if (k === 'statuses' && isDefaultStatuses) return false;
    const val = (filters as Record<string, unknown>)[k];
    if (Array.isArray(val)) return val.length > 0;
    return val !== undefined && val !== null && val !== '';
  }).length + (search.trim() ? 1 : 0);

  const handleExportExcel = async () => {
    const exportFilters: IncidentFilters = { ...filters, search: search.trim() || undefined };
    const { page: _p, limit: _l, ...exportOnly } = exportFilters;
    await incidentsApi.exportExcel(exportOnly);
  };

  // Definición de columnas de Trabajos Programados
  const initialColumns = useMemo<ColumnDef<Incident>[]>(() => [
    {
      id: 'code',
      label: 'Nº Registro',
      field: 'code',
      defaultWidth: 170,
      minWidth: 120,
      render: (inc) => (
        <span className="font-mono text-[#3B82C4] font-semibold block truncate">
          {inc.code || `PREV-${inc.id.split('-')[0]}`}
        </span>
      ),
    },
    {
      id: 'building',
      label: 'Inmueble',
      field: 'building',
      defaultWidth: 230,
      minWidth: 140,
      render: (inc) => (
        <span className="font-medium text-[#E4E6EB] block truncate" title={inc.building?.name || ''}>
          {inc.building?.name || '-'}
        </span>
      ),
    },
    {
      id: 'element',
      label: 'Sistema / Elemento',
      field: 'element',
      defaultWidth: 220,
      minWidth: 130,
      render: (inc) => (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#3B82C4]/15 text-[#3B82C4] border border-[#3B82C4]/30 max-w-full truncate">
          <ShieldCheck size={11} className="shrink-0" /> <span className="truncate">{inc.element || 'Instalación General'}</span>
        </span>
      ),
    },
    {
      id: 'symptomText',
      label: 'Descripción del Trabajo',
      field: 'symptomText',
      defaultWidth: 280,
      minWidth: 150,
      render: (inc) => (
        <span className="text-[#8B8FA8] block truncate" title={inc.symptomText}>
          {inc.symptomText}
        </span>
      ),
    },
    {
      id: 'affectedAt',
      label: 'Fecha Programada',
      field: 'affectedAt',
      defaultWidth: 160,
      minWidth: 120,
      render: (inc) => (
        <span className="font-mono text-[#8B8FA8] text-[11px] whitespace-nowrap">
          {format(new Date(inc.affectedAt), 'dd/MM/yyyy HH:mm', { locale: es })}
        </span>
      ),
    },
    {
      id: 'status',
      label: 'Estado',
      field: 'status',
      defaultWidth: 140,
      minWidth: 110,
      render: (inc) => <StatusBadge status={inc.status} />,
    },
  ], []);

  const {
    columns,
    widths,
    draggedColId,
    dragOverColId,
    startResizing,
    handleDragStart,
    handleDragOver,
    handleDrop,
  } = useResizableAndReorderableColumns<Incident>('scheduled_table', initialColumns);

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A] overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#E4E6EB] flex items-center gap-2.5">
            <Calendar className="text-[#3B82C4]" size={24} />
            Trabajos Programados & Mantenimiento Preventivo
          </h1>
          <p className="text-xs text-[#8B8FA8] mt-0.5">
            {total > 0 ? `${total} actuaciones programadas / normativas PCI` : 'Sin trabajos programados'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => queryClient.invalidateQueries({ queryKey: ['scheduled-maintenance'] })}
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
          <Button variant="primary" onClick={() => setIsNewModalOpen(true)} className="flex items-center gap-2">
            <Plus size={16} /> Nuevo Trabajo Programado
          </Button>
        </div>
      </div>

      {/* Buscador */}
      <div className="relative mb-4">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#55596B]" size={16} />
        <input
          id="scheduled-search"
          name="search"
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setFilters((f) => ({ ...f, page: 1 }));
          }}
          placeholder="Buscar por código, edificio, sistema o descripción del trabajo..."
          className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4] transition-colors"
        />
      </div>

      {/* Tabla de Trabajos Programados Ajustable y Arrastrable */}
      <div className="flex-1 overflow-auto rounded-2xl border border-[#2A2D35] bg-[#1E2126] shadow-xl">
        {isLoading ? (
          <PageLoader />
        ) : incidents.length === 0 ? (
          <div className="p-12 text-center text-[#8B8FA8] flex flex-col items-center justify-center h-full">
            <Calendar size={36} className="opacity-30 mb-3" />
            <p className="text-base font-semibold text-[#E4E6EB]">No hay trabajos programados</p>
            <p className="text-xs text-[#8B8FA8] mt-1">No se encontraron registros para los filtros seleccionados.</p>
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
                  className="hover:bg-[#252830] transition-colors cursor-pointer"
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
      <NewIncidentModal isOpen={isNewModalOpen} onClose={() => setIsNewModalOpen(false)} defaultMaintenanceType="preventivo" />
      <IncidentFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        onApply={(f) => setFilters((prev) => ({ ...prev, ...f, page: 1, maintenanceTypes: ['preventivo'] }))}
        provinces={catalog?.provinces.map((p) => p.name) || []}
        buildings={catalog?.provinces.flatMap((p) => p.buildings.map(b => ({ id: b.id, name: b.name, region: b.region ?? null }))) || []}
      />
    </div>
  );
}




