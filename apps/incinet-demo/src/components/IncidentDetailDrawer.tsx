import type { IncidentAction } from '../types';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  X,
  RotateCcw,
  Building,
  Paperclip,
  Send,
  Download,
  Edit2,
  Check,
  Layers,
  Cpu,
  ChevronDown,
  Building2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

import { incidentsApi, incidentActionsApi, incidentAttachmentsApi } from '../api/incidents';
import { StatusBadge, SlaBadge, MaintenanceTypeBadge, SEVERITY_CONFIG, SymptomTypeBadge } from './ui/Badge';
import { Button } from './ui/Button';
import { PageLoader } from './ui/PageLoader';
import { useAuthStore } from '../store/auth.store';
import type { IncidentStatus, Severity, WorkOrder, IncidentDomain } from '../types';

function safeFormat(dateStr: string | undefined | null, fmt: string): string {
  if (!dateStr) return '—';
  try {
    return format(new Date(dateStr), fmt, { locale: es });
  } catch {
    return '—';
  }
}

const SEVERITIES: { value: Severity; label: string; icon: string }[] = [
  { value: 'baja', label: 'Baja', icon: '🟢' },
  { value: 'media', label: 'Normal', icon: '🔵' },
  { value: 'alta', label: 'Alta', icon: '🟠' },
  { value: 'critica', label: 'Crítica', icon: '🔴' },
];


function SeveritySelector({
  current,
  onChange,
  isPending,
}: {
  current: Severity;
  onChange: (s: Severity) => void;
  isPending: boolean;
}) {
  const [open, setOpen] = useState(false);
  const cfg = SEVERITY_CONFIG[current] ?? SEVERITY_CONFIG.baja;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium font-mono text-xs border transition-all cursor-pointer ${cfg.classes} hover:opacity-80`}
        disabled={isPending}
      >
        <span className="text-[11px]">{current === 'media' ? '🟡' : current === 'baja' ? '🟢' : current === 'alta' ? '🟠' : '🔴'}</span>
        {cfg.label}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-1 z-20 bg-[#1E2126] border border-[#2A2D35] rounded-xl shadow-2xl overflow-hidden min-w-[140px]">
          {SEVERITIES.map((sev) => (
            <button
              key={sev.value}
              type="button"
              onClick={() => {
                onChange(sev.value);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs text-left hover:bg-[#252830] transition-colors ${
                sev.value === current ? 'bg-[#252830] font-bold' : ''
              }`}
            >
              <span>{sev.icon}</span>
              <span className="text-[#E4E6EB] font-medium">{sev.label}</span>
              {sev.value === current && <Check size={12} className="ml-auto text-[#3B82C4]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface DelegationPanelProps {
  incidentId: string;
  currentDomain: IncidentDomain;
  currentWorkOrders: { id: string; company?: { id: string; name: string }; status: string; notes?: string | null; createdAt: string }[];
  onDomainChange: (domain: IncidentDomain) => void;
  isDomainPending: boolean;
  onSuccess: () => void;
}

function DelegationPanel({
  currentDomain,
  currentWorkOrders,
  onDomainChange,
  isDomainPending,
}: DelegationPanelProps) {

  const domainOptions: { id: IncidentDomain; label: string; color: string; desc: string }[] = [
    { id: 'cis', label: 'CIS', color: '#06B6D4', desc: 'Gestión Central CIS' },
    { id: 'seguridad', label: 'Seguridad', color: '#8B5CF6', desc: 'CCTV & Accesos' },
    { id: 'pci', label: 'PCI', color: '#10B981', desc: 'Contra Incendios' },
    { id: 'inmobiliario', label: 'Inmobiliario', color: '#F59E0B', desc: 'Servicios Facility' },
  ];

  return (
    <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-3.5">
      {/* Selector de Área Responsable */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 size={15} className="text-[#3B82C4]" />
            <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider">
              Área / Empresa Responsable
            </span>
          </div>
          {currentDomain !== 'cis' && (
            <button
              type="button"
              onClick={() => onDomainChange('cis')}
              disabled={isDomainPending}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#06B6D4]/15 text-[#06B6D4] border border-[#06B6D4]/40 hover:bg-[#06B6D4]/25 transition-all disabled:opacity-50"
              title="Devolver la responsabilidad al CIS para validación y cierre"
            >
              <RotateCcw size={12} />
              Devolver al CIS
            </button>
          )}
        </div>

        {/* 4 Opciones: CIS, Seguridad, PCI, Inmobiliario */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {domainOptions.map((opt) => {
            const isSelected = currentDomain === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onDomainChange(opt.id)}
                disabled={isDomainPending}
                className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all text-xs ${
                  isSelected
                    ? 'shadow-md border-opacity-100 font-bold'
                    : 'bg-[#14161A] border-[#2A2D35] text-[#8B8FA8] hover:border-[#3B82C4]/40 hover:text-[#E4E6EB]'
                }`}
                style={
                  isSelected
                    ? { borderColor: opt.color, backgroundColor: `${opt.color}20`, color: opt.color }
                    : {}
                }
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="font-semibold text-xs">{opt.label}</span>
                  {isSelected && <Check size={13} style={{ color: opt.color }} />}
                </div>
                <span className="text-[10px] text-[#8B8FA8] line-clamp-1">{opt.desc}</span>
              </button>
            );
          })}
        </div>

        {currentDomain !== 'cis' && (
          <div className="p-2.5 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs text-[#F59E0B]">
              <ShieldCheck size={14} className="shrink-0" />
              <span>
                Asignada actualmente a <strong>{domainOptions.find(d => d.id === currentDomain)?.label}</strong>. Para poder cerrarla, debe devolverse al <strong>CIS</strong>.
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onDomainChange('cis')}
              disabled={isDomainPending}
              className="text-xs shrink-0"
            >
              <RotateCcw size={12} className="mr-1" /> Devolver al CIS
            </Button>
          </div>
        )}
      </div>

      {/* Historial de Órdenes de Trabajo / Contratas */}
      {currentWorkOrders.length > 0 && (
        <div className="space-y-1.5 pt-2 border-t border-[#2A2D35]">
          <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider block">
            Órdenes de Trabajo Registradas
          </span>
          {currentWorkOrders.map((wo) => (
            <div key={wo.id} className="p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35] text-xs space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Building2 size={13} className="text-[#3B82C4]" />
                  <span className="font-semibold text-[#E4E6EB]">{wo.company?.name || 'Contrata'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-[#252830] border border-[#3E424D] text-[#8B8FA8]">
                    {wo.status === 'asignada' ? '📋 Asignada' : wo.status === 'en_curso' ? '⚙️ En curso' : '✅ Completada'}
                  </span>
                  <span className="font-mono text-[10px] text-[#55596B]">{safeFormat(wo.createdAt, 'dd/MM/yy HH:mm')}</span>
                </div>
              </div>
              {wo.notes && <p className="text-[11px] text-[#8B8FA8] italic">Notas: {wo.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface IncidentDetailDrawerProps {
  incidentId: string | null;
  onClose: () => void;
}

export function IncidentDetailDrawer({ incidentId, onClose }: IncidentDetailDrawerProps) {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === 'admin';

  const [newActionText, setNewActionText] = useState('');
  const [visibleToExternal, setVisibleToExternal] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isEditingSymptom, setIsEditingSymptom] = useState(false);
  const [symptomText, setSymptomText] = useState('');

  // Modal / Formulario de Cierre con Causa Raíz
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [rootCauseText, setRootCauseText] = useState('');
  const [closeError, setCloseError] = useState<string | null>(null);

  const { data: incident, isLoading } = useQuery({
    queryKey: ['incident', incidentId],
    queryFn: () => incidentsApi.getOne(incidentId!),
    enabled: !!incidentId,
  });

  const { data: actions } = useQuery({
    queryKey: ['incident-actions', incidentId],
    queryFn: () => incidentActionsApi.getActions(incidentId!),
    enabled: !!incidentId,
  });

  const { data: attachments } = useQuery({
    queryKey: ['incident-attachments', incidentId],
    queryFn: () => incidentAttachmentsApi.getAttachments(incidentId!),
    enabled: !!incidentId,
  });

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: IncidentStatus) => incidentsApi.updateStatus(incidentId!, newStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const validateAndCloseMutation = useMutation({
    mutationFn: () => incidentsApi.validateAndClose(incidentId!, rootCauseText),
    onSuccess: () => {
      setShowCloseModal(false);
      setRootCauseText('');
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const reopenMutation = useMutation({
    mutationFn: () => incidentsApi.reopen(incidentId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const updateDomainMutation = useMutation({
    mutationFn: (domain: IncidentDomain) => incidentsApi.updateDomain(incidentId!, domain),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const updateSeverityMutation = useMutation({
    mutationFn: (severity: Severity) => incidentsApi.updateSeverity(incidentId!, severity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
    },
  });

  const updateSymptomMutation = useMutation({
    mutationFn: (text: string) => incidentsApi.updateSymptom(incidentId!, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      setIsEditingSymptom(false);
    },
  });

  const addActionMutation = useMutation({
    mutationFn: () => incidentActionsApi.addAction(incidentId!, newActionText),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident-actions', incidentId] });
      queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
      setNewActionText('');
    },
  });

  const uploadMultipleAttachmentsMutation = useMutation({
    mutationFn: async (files: File[]) => {
      for (const file of files) {
        await incidentAttachmentsApi.uploadAttachment(incidentId!, file);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incident-attachments', incidentId] });
      setSelectedFiles([]);
    },
  });

  if (!incidentId) return null;

  const canEdit = currentUser?.role === 'admin' || (currentUser?.role === 'operador' && incident?.status !== 'cerrada');
  const canChangeStatus = currentUser?.role === 'admin' || currentUser?.role === 'operador';
  const canDelegate = currentUser?.role === 'admin' || currentUser?.role === 'operador';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-2xl bg-[#14161A] border-l border-[#2A2D35] h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 bg-[#1E2126] border-b border-[#2A2D35] flex items-center justify-between">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-sm font-bold text-[#3B82C4]">
              {incident?.code ?? `INC-${incident?.id?.split('-')[0]}`}
            </span>
            {incident && <StatusBadge status={incident.status} pulse={incident.status === 'activa' || incident.status === 'pendiente_validacion'} />}
            {incident && <MaintenanceTypeBadge type={incident.maintenanceType} />}
            {incident && <SymptomTypeBadge type={incident.type} />}
            {incident && canEdit && (
              <SeveritySelector
                current={incident.severity}
                onChange={(s) => updateSeverityMutation.mutate(s)}
                isPending={updateSeverityMutation.isPending}
              />
            )}
            {incident && !canEdit && <SlaBadge severity={incident.severity} />}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => incidentsApi.exportPdf(incidentId!)}
              className="p-1.5 text-[#8B8FA8] hover:text-[#E4E6EB] rounded hover:bg-[#252830] transition-colors"
              title="Descargar Ficha PDF"
            >
              <Download size={16} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-[#8B8FA8] hover:text-[#E4E6EB] rounded hover:bg-[#252830] transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {isLoading || !incident ? (
          <div className="flex-1 flex items-center justify-center">
            <PageLoader />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Metadatos y Tiempos */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35]">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8B8FA8] block mb-0.5">Fecha Afectación</span>
                <span className="text-xs font-mono text-[#3B82C4] font-medium block">
                  {safeFormat(incident.affectedAt || incident.createdAt, 'dd/MM/yyyy HH:mm')}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8B8FA8] block mb-0.5">Fecha Creación</span>
                <span className="text-xs font-mono text-[#E4E6EB] block">
                  {safeFormat(incident.createdAt, 'dd/MM/yyyy HH:mm')}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-[#8B8FA8] block mb-0.5">Límite Estimado</span>
                <span className="text-xs font-mono text-[#E5A83B] font-medium block">
                  {safeFormat(incident.slaDeadline, 'dd/MM/yyyy HH:mm')}
                </span>
              </div>
            </div>

            {/* Causa Raíz si está cerrada */}
            {incident.rootCause && (
              <div className="bg-[#4C9A6A]/10 border border-[#4C9A6A]/30 p-4 rounded-xl space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#4C9A6A] flex items-center gap-1.5">
                  <ShieldCheck size={14} /> Causa Raíz Diagnosticada y Validada por CIS
                </span>
                <p className="text-xs text-[#E4E6EB]">{incident.rootCause}</p>
              </div>
            )}

            {/* Ubicación */}
            <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider block">
                Ubicación y Elemento Afectado
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35]">
                  <span className="text-[10px] text-[#8B8FA8] flex items-center gap-1 mb-0.5">
                    <Building size={12} className="text-[#3B82C4]" /> Edificio
                  </span>
                  <span className="font-semibold text-[#E4E6EB]">{incident.building?.name || 'No especificado'}</span>
                  {incident.building?.region && (
                    <span className="text-[10px] text-[#55596B] block">({incident.building.region})</span>
                  )}
                </div>
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35]">
                  <span className="text-[10px] text-[#8B8FA8] flex items-center gap-1 mb-0.5">
                    <Layers size={12} className="text-[#3B82C4]" /> Planta
                  </span>
                  <span className="font-semibold text-[#E4E6EB]">{incident.floor || 'No especificada'}</span>
                </div>
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#4C9A6A]/30 bg-[#4C9A6A]/5">
                  <span className="text-[10px] text-[#4C9A6A] flex items-center gap-1 mb-0.5 font-semibold">
                    <Cpu size={12} /> Elemento
                  </span>
                  <span className="font-bold text-[#E4E6EB]">{incident.element || 'No especificado'}</span>
                </div>
              </div>
            </div>

            {/* Síntoma */}
            <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider">
                  Descripción del Síntoma
                </span>
                {canEdit && !isEditingSymptom && (
                  <button
                    onClick={() => { setSymptomText(incident.symptomText); setIsEditingSymptom(true); }}
                    className="text-xs text-[#3B82C4] hover:text-[#2F6DA6] flex items-center gap-1"
                  >
                    <Edit2 size={12} /> Editar
                  </button>
                )}
              </div>
              {isEditingSymptom ? (
                <div className="space-y-3">
                  <textarea
                    value={symptomText}
                    onChange={(e) => setSymptomText(e.target.value)}
                    className="w-full bg-[#14161A] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] focus:outline-none focus:border-[#3B82C4]"
                    rows={3}
                  />
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" size="sm" onClick={() => setIsEditingSymptom(false)}>Cancelar</Button>
                    <Button variant="primary" size="sm" onClick={() => updateSymptomMutation.mutate(symptomText)} disabled={updateSymptomMutation.isPending}>
                      <Check size={14} className="mr-1" /> Guardar
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#E4E6EB] leading-relaxed whitespace-pre-wrap">{incident.symptomText}</p>
              )}
            </div>

            {/* Cambiar Estado y Validación de Cierre */}
            {canChangeStatus && (
              <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider block mb-0.5">Gestión de Estado</span>
                    <span className="text-xs text-[#55596B]">
                      Estado actual: <strong className="text-[#E4E6EB]">{incident.status}</strong>
                    </span>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {incident.status !== 'activa' && incident.status !== 'cerrada' && (
                      <Button variant="secondary" size="sm" onClick={() => updateStatusMutation.mutate('activa')} disabled={updateStatusMutation.isPending}>
                        Marcar Activa
                      </Button>
                    )}
                    {incident.status !== 'pospuesta' && incident.status !== 'cerrada' && (
                      <Button variant="secondary" size="sm" onClick={() => updateStatusMutation.mutate('pospuesta')} disabled={updateStatusMutation.isPending}>
                        Posponer
                      </Button>
                    )}
                    {incident.status !== 'pendiente_validacion' && incident.status !== 'cerrada' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => updateStatusMutation.mutate('pendiente_validacion')}
                        disabled={updateStatusMutation.isPending}
                        className="border-amber-500/40 text-amber-300 hover:bg-amber-500/15"
                        title="Marcar actuacion finalizada por contrata y devolver al CIS para validacion"
                      >
                        Pendiente Validacion (CIS)
                      </Button>
                    )}
                    {incident.status !== 'cerrada' && (
                      <div className="relative group">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={incident.domain !== 'cis'}
                          onClick={() => setShowCloseModal(true)}
                          title={incident.domain !== 'cis' ? 'Para cerrar la incidencia debe estar devuelta/asignada al CIS' : undefined}
                        >
                          <CheckCircle2 size={14} className="mr-1.5 text-[#4C9A6A]" /> Validar y Cerrar
                        </Button>
                        {incident.domain !== 'cis' && (
                          <div className="hidden group-hover:block absolute bottom-full mb-1 left-0 z-50 px-2 py-1 bg-black/90 text-amber-300 text-[10px] rounded shadow-lg whitespace-nowrap border border-amber-500/30">
                            Solo el CIS puede validar y cerrar. Devuelve la incidencia al CIS.
                          </div>
                        )}
                      </div>
                    )}
                    {incident.status === 'cerrada' &&
                      isAdmin &&
                      (incident.closedAt || incident.updatedAt) &&
                      (Date.now() - new Date(incident.closedAt || incident.updatedAt).getTime() < 48 * 60 * 60 * 1000) && (
                      <button
                        onClick={() => reopenMutation.mutate()}
                        disabled={reopenMutation.isPending}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30 hover:bg-[#10B981]/25 transition-colors disabled:opacity-50"
                        title="Reabrir incidencia (disponible 48h tras el cierre)"
                      >
                        <RotateCcw size={13} />
                        Reabrir incidencia
                      </button>
                    )}
                  </div>
                </div>

                {/* Formulario de Cierre con Causa Raíz */}
                {showCloseModal && (
                  <div className="p-3.5 bg-[#14161A] rounded-xl border border-[#4C9A6A]/40 space-y-2.5 animate-in fade-in duration-150">
                    <div>
                      <span className="text-xs font-semibold text-[#E4E6EB] block">Validación y Cierre de Incidencia (CIS)</span>
                      <span className="text-[11px] text-[#8B8FA8]">Indica la Causa Raíz comprobada antes de dar por cerrada la incidencia:</span>
                    </div>
                    {closeError && (
                      <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                        <span>⚠️ {closeError}</span>
                      </div>
                    )}
                    <textarea
                      value={rootCauseText}
                      onChange={(e) => {
                        setRootCauseText(e.target.value);
                        if (closeError) setCloseError(null);
                      }}
                      rows={2}
                      placeholder="Ej: Sustitución de módulo de fuente averiada... (mínimo 5 caracteres)"
                      className="w-full px-3 py-2 bg-[#1E2126] border border-[#2A2D35] rounded-lg text-xs text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#4C9A6A]"
                    />
                    <div className="flex items-center justify-between text-[10px] text-[#8B8FA8] px-1">
                      <span>Mínimo 5 caracteres para validar cierre</span>
                      <span className={rootCauseText.trim().length >= 5 ? 'text-[#10B981] font-bold' : 'text-amber-400'}>
                        {rootCauseText.trim().length} / 5
                      </span>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setShowCloseModal(false)}>Cancelar</Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={rootCauseText.trim().length < 5 || validateAndCloseMutation.isPending}
                        onClick={() => validateAndCloseMutation.mutate()}
                      >
                        <Check size={14} className="mr-1.5" /> Confirmar Cierre Definitivo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Delegación a Contrata */}
            {canDelegate && incident.status !== 'cerrada' && (
              <DelegationPanel
                incidentId={incidentId}
                currentDomain={incident.domain}
                currentWorkOrders={(incident.workOrders || []) as WorkOrder[]}
                onDomainChange={(d: IncidentDomain) => updateDomainMutation.mutate(d)}
                isDomainPending={updateDomainMutation.isPending}
                onSuccess={() => {
                  queryClient.invalidateQueries({ queryKey: ['incident', incidentId] });
                  queryClient.invalidateQueries({ queryKey: ['incidents'] });
                }}
              />
            )}

            {/* Historial de Actuaciones */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B8FA8]">
                Historial de Actuaciones ({actions?.length || 0})
              </h3>
              <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-3">
                <textarea
                  id="drawer-action-text" name="actionText" placeholder="Añadir nueva actuación registrada..."
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  className="w-full bg-[#14161A] border border-[#2A2D35] rounded-xl p-2.5 text-xs text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4]"
                  rows={2}
                />
                <div className="flex justify-between items-center">
                  <label className="flex items-center gap-2 text-xs text-[#8B8FA8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={visibleToExternal}
                      onChange={(e) => setVisibleToExternal(e.target.checked)}
                      className="rounded border-[#2A2D35] bg-[#14161A]"
                    />
                    Visible para Contratas Externas
                  </label>
                  <Button variant="primary" size="sm" disabled={!newActionText.trim() || addActionMutation.isPending} onClick={() => addActionMutation.mutate()}>
                    <Send size={14} className="mr-1.5" /> Registrar Actuación
                  </Button>
                </div>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {actions?.length === 0 ? (
                  <p className="text-xs text-[#55596B] italic py-2">No hay actuaciones registradas.</p>
                ) : (
                  actions?.map((act: IncidentAction) => (
                    <div key={act.id} className="bg-[#1E2126] p-3 rounded-xl border border-[#2A2D35] text-xs space-y-1">
                      <div className="flex justify-between items-center text-[#8B8FA8]">
                        <span className="font-medium text-[#E4E6EB]">{(act as IncidentAction).user?.name || (act as IncidentAction & { author?: { name: string } }).author?.name || 'Operador'}</span>
                        <span className="font-mono text-[10px]">{safeFormat(act.createdAt, 'dd/MM/yyyy HH:mm')}</span>
                      </div>
                      <p className="text-[#E4E6EB] text-sm">{act.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Adjuntos */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8B8FA8]">
                Adjuntos ({attachments?.length || 0})
              </h3>
              <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-3">
                <div className="flex items-center gap-3">
                  <input type="file" id="file-upload" className="hidden" onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))} />
                  <label htmlFor="file-upload" className="cursor-pointer px-3 py-1.5 bg-[#14161A] border border-[#2A2D35] hover:border-[#3B82C4] rounded-lg text-xs text-[#E4E6EB] flex items-center gap-2">
                    <Paperclip size={14} /> {selectedFiles.length > 0 ? `${selectedFiles.length} archivo(s) seleccionado(s)` : 'Seleccionar Archivos / Fotos'}
                  </label>
                  {selectedFiles.length > 0 && (
                    <Button variant="primary" size="sm" onClick={() => uploadMultipleAttachmentsMutation.mutate(selectedFiles)} disabled={uploadMultipleAttachmentsMutation.isPending}>
                      Subir
                    </Button>
                  )}
                </div>
                <div className="space-y-2">
                  {attachments?.map((att: { id: string; filename: string; sha256: string; sizeBytes: number }) => (
                    <div key={att.id} className="flex justify-between items-center p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35] text-xs">
                      <div>
                        <span className="font-medium text-[#E4E6EB] block">{att.filename}</span>
                        <span className="font-mono text-[10px] text-[#55596B] block truncate max-w-xs">SHA-256: {att.sha256}</span>
                      </div>
                      <span className="text-[10px] text-[#8B8FA8] font-mono">{(att.sizeBytes / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

















