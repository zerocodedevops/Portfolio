import type { Severity, IncidentStatus, MaintenanceType } from '../../types';
import { TriangleAlert, Wrench, ShieldAlert } from 'lucide-react';

export const SEVERITY_CONFIG: Record<
  Severity,
  { label: string; color: string; bg: string; border: string; desc: string; classes: string }
> = {
  baja: {
    label: 'Baja',
    color: '#8B8FA8',
    bg: '#8B8FA815',
    border: '#8B8FA840',
    desc: 'Sin impacto operacional (15 días)',
    classes: 'bg-[#8B8FA8]/15 text-[#8B8FA8] border-[#8B8FA8]/30',
  },
  media: {
    label: 'Normal',
    color: '#3B82C4',
    bg: '#3B82C415',
    border: '#3B82C440',
    desc: 'Impacto menor habitual (7 días)',
    classes: 'bg-[#3B82C4]/15 text-[#3B82C4] border-[#3B82C4]/30',
  },
  alta: {
    label: 'Alta',
    color: '#E5A83B',
    bg: '#E5A83B15',
    border: '#E5A83B40',
    desc: 'Afectación a seguridad/operación (48h)',
    classes: 'bg-[#E5A83B]/15 text-[#E5A83B] border-[#E5A83B]/30',
  },
  critica: {
    label: 'Crítica',
    color: '#DC4C3E',
    bg: '#DC4C3E15',
    border: '#DC4C3E40',
    desc: 'Emergencia de seguridad o riesgo (8h)',
    classes: 'bg-[#DC4C3E]/15 text-[#DC4C3E] border-[#DC4C3E]/30',
  },
};

export function StatusBadge({ status, pulse = false }: { status: IncidentStatus; pulse?: boolean }) {
  const styles: Record<IncidentStatus, string> = {
    activa: 'bg-[#DC4C3E]/15 text-[#DC4C3E] border-[#DC4C3E]/30',
    pospuesta: 'bg-[#E5A83B]/15 text-[#E5A83B] border-[#E5A83B]/30',
    pendiente_validacion: 'bg-[#3B82C4]/15 text-[#3B82C4] border-[#3B82C4]/30',
    cerrada: 'bg-[#4C9A6A]/15 text-[#4C9A6A] border-[#4C9A6A]/30',
  };

  const labels: Record<IncidentStatus, string> = {
    activa: 'Activa',
    pospuesta: 'Pospuesta',
    pendiente_validacion: 'Pend. Validación',
    cerrada: 'Cerrada',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${styles[status]} ${pulse && status === 'activa' ? 'animate-pulse' : ''}`}>
      {labels[status]}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: Severity }) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.media;

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border"
      style={{ color: config.color, backgroundColor: config.bg, borderColor: config.border }}
    >
      {config.label}
    </span>
  );
}

export const SlaBadge = SeverityBadge;

export function MaintenanceTypeBadge({ type }: { type: MaintenanceType }) {
  const isPreventive = type === 'preventivo';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border ${
        isPreventive
          ? 'bg-[#3B82C4]/15 text-[#3B82C4] border-[#3B82C4]/30'
          : 'bg-[#E5A83B]/15 text-[#E5A83B] border-[#E5A83B]/30'
      }`}
    >
      {isPreventive ? 'PREVENTIVO' : 'CORRECTIVO'}
    </span>
  );
}

export function SymptomTypeBadge({ type }: { type: string }) {
  const t = type?.toLowerCase() || '';
  if (t === 'alarma') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#DC4C3E]/15 text-[#DC4C3E] border border-[#DC4C3E]/30">
        <TriangleAlert size={11} /> Alarma
      </span>
    );
  }
  if (t === 'averia' || t === 'avería') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E5A83B]/15 text-[#E5A83B] border border-[#E5A83B]/30">
        <Wrench size={11} /> Avería
      </span>
    );
  }
  if (t === 'sabotaje') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#9B51E0]/15 text-[#9B51E0] border border-[#9B51E0]/30">
        <ShieldAlert size={11} /> Sabotaje
      </span>
    );
  }
  return <span className="text-xs text-[#8B8FA8] capitalize">{type}</span>;
}
