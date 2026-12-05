import { useState } from 'react';
import { X, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';
import type { IncidentFilters, IncidentStatus, Severity, MaintenanceType } from '../types';
import { format } from 'date-fns';

interface IncidentFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: IncidentFilters;
  onApply: (filters: IncidentFilters) => void;
  provinces: string[];
  buildings: { id: string; name: string; region: string | null }[];
}

const STATUSES: { value: IncidentStatus; label: string; color: string }[] = [
  { value: 'activa', label: 'Activa', color: '#DC4C3E' },
  { value: 'pospuesta', label: 'Pospuesta', color: '#E5A83B' },
  { value: 'pendiente_validacion', label: 'Pend. Validación CIS', color: '#9B51E0' },
  { value: 'cerrada', label: 'Cerrada', color: '#4C9A6A' },
];

const SEVERITIES: { value: Severity; label: string; icon: string }[] = [
  { value: 'critica', label: 'Crítica (8h)', icon: '🔴' },
  { value: 'alta', label: 'Alta (48h)', icon: '🟠' },
  { value: 'media', label: 'Normal (7d)', icon: '🟡' },
  { value: 'baja', label: 'Baja (15d)', icon: '🟢' },
];

const MAINTENANCE_TYPES: { value: MaintenanceType; label: string }[] = [
  { value: 'correctivo', label: 'Correctivo (Avería imprevista)' },
  { value: 'preventivo', label: 'Preventivo (Revisión periódica)' },
];

export function IncidentFilterModal({ isOpen, onClose, filters, onApply, provinces, buildings }: IncidentFilterModalProps) {
  const [localFilters, setLocalFilters] = useState<IncidentFilters>({ ...filters });

  if (!isOpen) return null;

  const toggleStatus = (v: IncidentStatus) => {
    const current = localFilters.statuses || [];
    setLocalFilters((f) => ({
      ...f,
      statuses: current.includes(v) ? current.filter((s) => s !== v) : [...current, v],
    }));
  };

  const toggleSeverity = (v: Severity) => {
    const current = localFilters.severities || [];
    setLocalFilters((f) => ({
      ...f,
      severities: current.includes(v) ? current.filter((s) => s !== v) : [...current, v],
    }));
  };

  const toggleMaintenance = (v: MaintenanceType) => {
    const current = localFilters.maintenanceTypes || [];
    setLocalFilters((f) => ({
      ...f,
      maintenanceTypes: current.includes(v) ? current.filter((m) => m !== v) : [...current, v],
    }));
  };

  const resetFilters = () => setLocalFilters({ page: 1, limit: filters.limit || 25, statuses: ['activa', 'pospuesta', 'pendiente_validacion'] });

  const handleApply = () => {
    onApply({ ...localFilters, page: 1 });
    onClose();
  };

  const activeCount = [
    (localFilters.statuses?.length || 0) > 0,
    (localFilters.severities?.length || 0) > 0,
    (localFilters.maintenanceTypes?.length || 0) > 0,
    !!localFilters.province,
    !!localFilters.buildingId,
    !!localFilters.startDate || !!localFilters.endDate,
  ].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-[#2A2D35] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#3B82C4]/20 border border-[#3B82C4]/40 rounded-xl">
              <SlidersHorizontal size={18} className="text-[#3B82C4]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#E4E6EB]">Filtros Avanzados</h2>
              {activeCount > 0 && (
                <p className="text-[10px] text-[#3B82C4]">{activeCount} filtro{activeCount > 1 ? 's' : ''} activo{activeCount > 1 ? 's' : ''}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={resetFilters} className="flex items-center gap-1.5 text-xs text-[#8B8FA8] hover:text-[#E4E6EB] transition-colors px-2 py-1.5 rounded-lg hover:bg-[#1E2126]">
              <RotateCcw size={13} /> Limpiar
            </button>
            <button onClick={onClose} className="text-[#8B8FA8] hover:text-[#E4E6EB] transition-colors p-1">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 p-5 space-y-5">

          {/* Estado */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Estado de la Incidencia</label>
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map((s) => {
                const isChecked = (localFilters.statuses || []).includes(s.value);
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => toggleStatus(s.value)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer text-left ${
                      isChecked ? 'text-white' : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                    }`}
                    style={isChecked ? { borderColor: s.color, backgroundColor: `${s.color}25`, color: 'white' } : {}}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center border text-[10px] shrink-0 ${isChecked ? 'bg-current border-current' : 'border-[#55596B]'}`}
                      style={isChecked ? { borderColor: s.color, backgroundColor: s.color } : {}}>
                      {isChecked && '✓'}
                    </span>
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Severidad */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Severidad</label>
            <div className="grid grid-cols-2 gap-2">
              {SEVERITIES.map((s) => {
                const isChecked = (localFilters.severities || []).includes(s.value);
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => toggleSeverity(s.value)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer text-left ${
                      isChecked ? 'border-[#3B82C4] bg-[#3B82C4]/20 text-white' : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[10px] ${isChecked ? 'bg-[#3B82C4] border-[#3B82C4] text-white' : 'border-[#55596B]'}`}>
                      {isChecked && '✓'}
                    </span>
                    <span>{s.icon}</span> {s.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tipo de Mantenimiento */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Tipo de Mantenimiento</label>
            <div className="space-y-2">
              {MAINTENANCE_TYPES.map((m) => {
                const isChecked = (localFilters.maintenanceTypes || []).includes(m.value);
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => toggleMaintenance(m.value)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer w-full text-left ${
                      isChecked ? 'border-[#3B82C4] bg-[#3B82C4]/20 text-white' : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                    }`}
                  >
                    <span className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[10px] ${isChecked ? 'bg-[#3B82C4] border-[#3B82C4] text-white' : 'border-[#55596B]'}`}>
                      {isChecked && '✓'}
                    </span>
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Provincia */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Provincia</label>
            <select
              value={localFilters.province || ''}
              onChange={(e) => setLocalFilters((f) => ({ ...f, province: e.target.value || undefined, buildingId: undefined }))}
              className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"
            >
              <option value="">Todas las provincias</option>
              {provinces.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Edificio */}
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Edificio concreto</label>
            <select
              value={localFilters.buildingId || ''}
              onChange={(e) => setLocalFilters((f) => ({ ...f, buildingId: e.target.value || undefined }))}
              className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"
            >
              <option value="">Todos los edificios</option>
              {buildings
                .filter((b) => !localFilters.province || b.region === localFilters.province)
                .map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
            </select>
          </div>

          {/* Rango de fechas */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Desde (Fecha Creación)</label>
              <input
                type="date"
                value={localFilters.startDate ? format(new Date(localFilters.startDate), 'yyyy-MM-dd') : ''}
                onChange={(e) => setLocalFilters((f) => ({ ...f, startDate: e.target.value ? new Date(e.target.value).toISOString() : undefined }))}
                className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#8B8FA8] block mb-2">Hasta</label>
              <input
                type="date"
                value={localFilters.endDate ? format(new Date(localFilters.endDate), 'yyyy-MM-dd') : ''}
                onChange={(e) => setLocalFilters((f) => ({ ...f, endDate: e.target.value ? new Date(e.target.value + 'T23:59:59').toISOString() : undefined }))}
                className="w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-5 border-t border-[#2A2D35] shrink-0">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" onClick={handleApply}>
            Aplicar {activeCount > 0 ? `(${activeCount} filtros)` : 'Filtros'}
          </Button>
        </div>
      </div>
    </div>
  );
}

