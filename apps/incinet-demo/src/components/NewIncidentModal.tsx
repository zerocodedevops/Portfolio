import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  X,
  Building,
  Calendar,
  TriangleAlert,
  Wrench,
  ShieldAlert,
  Layers,
  Cpu,
  Clock,
  Sparkles,
  Check,
  Radio,
} from 'lucide-react';

import { incidentsApi } from '../api/incidents';
import { Button } from './ui/Button';
import { DateTimePickerPopup } from './DateTimePickerPopup';
import { BuildingHierarchyModal, type BuildingHierarchySelection } from './BuildingHierarchyModal';
import type { Severity, MaintenanceType } from '../types';

interface NewIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMaintenanceType?: 'correctivo' | 'preventivo';
}

const SEVERITIES: { value: Severity; label: string; desc: string; icon: string }[] = [
  { value: 'baja',    label: 'Baja',    desc: 'Sin impacto operacional (15 días)', icon: '🟢' },
  { value: 'media',   label: 'Normal',  desc: 'Impacto menor habitual (7 días)',    icon: '🟡' },
  { value: 'alta',    label: 'Alta',    desc: 'Afectación a seguridad/operación (48h)', icon: '🟠' },
  { value: 'critica', label: 'Crítica', desc: 'Emergencia de seguridad o riesgo (8h)', icon: '🔴' },
];

export function NewIncidentModal({ isOpen, onClose, defaultMaintenanceType = 'correctivo' }: NewIncidentModalProps) {
  const queryClient = useQueryClient();

  const [creationDate] = useState(new Date());
  const [affectedDate, setAffectedDate] = useState<Date>(new Date());
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

  const [isHierarchyOpen, setIsHierarchyOpen] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState('');
  const [selectedBuildingName, setSelectedBuildingName] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedElement, setSelectedElement] = useState('');

  const [symptomType, setSymptomType] = useState<'alarma' | 'averia' | 'sabotaje'>('averia');
  const [maintenanceType, setMaintenanceType] = useState<MaintenanceType>('correctivo');

  const [severity, setSeverity] = useState<Severity>('media');
  const [symptomText, setSymptomText] = useState('');
  const [externalReference, setExternalReference] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: catalog } = useQuery({
    queryKey: ['incident-catalog'],
    queryFn: () => incidentsApi.getCatalog(),
    enabled: isOpen,
  });

    useEffect(() => {
    if (isOpen) {
      setMaintenanceType(defaultMaintenanceType);
      if (defaultMaintenanceType === 'preventivo') {
        setSeverity('baja');
      }
    }
  }, [isOpen, defaultMaintenanceType]);

  const createMutation = useMutation({
    mutationFn: () =>
      incidentsApi.create({
        buildingId: selectedBuildingId,
        type: symptomType,
        maintenanceType,
        severity,
        symptomText,
        floor: selectedFloor,
        element: selectedElement,
        affectedAt: affectedDate.toISOString(),
        externalReference: externalReference.trim() || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['incidents'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-kpis'] });
      handleClose();
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setErrorMsg(msg || 'Error al generar la incidencia. Revisa los datos.');
    },
  });

  const handleClose = () => {
    setSelectedBuildingId('');
    setSelectedBuildingName('');
    setSelectedFloor('');
    setSelectedElement('');
    setSymptomText('');
    setExternalReference('');
    setErrorMsg(null);
    onClose();
  };

  if (!isOpen) return null;

  const isFormValid = !!selectedBuildingId && !!selectedFloor && !!selectedElement && !!symptomText.trim();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 animate-in zoom-in-95 duration-150">
        <div className="flex justify-between items-start border-b border-[#2A2D35] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#E4E6EB] flex items-center gap-2">
              <Sparkles size={20} className="text-[#3B82C4]" /> Generar Nueva Incidencia
            </h2>
            <p className="text-xs text-[#8B8FA8] mt-1">
              Registro asistido del Centro Integral de Seguridad (CIS)
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1 text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg hover:bg-[#1E2126] transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-[#DC4C3E]/15 border border-[#DC4C3E]/40 rounded-xl text-xs text-[#DC4C3E]">
            {errorMsg}
          </div>
        )}

        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#1E2126] p-3.5 rounded-xl border border-[#2A2D35]">
              <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block mb-1">
                1. Fecha Creación (Sistema)
              </span>
              <div className="flex items-center gap-2 text-xs font-mono text-[#E4E6EB]">
                <Clock size={14} className="text-[#3B82C4]" />
                {format(creationDate, 'dd/MM/yyyy HH:mm:ss', { locale: es })}
              </div>
            </div>

            <div className="bg-[#1E2126] p-3.5 rounded-xl border border-[#2A2D35] relative">
              <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block mb-1">
                2. Fecha de Afectación
              </span>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#3B82C4] font-medium">
                  {format(affectedDate, 'dd/MM/yyyy HH:mm', { locale: es })}
                </span>
                <button
                  type="button"
                  onClick={() => setIsDatePickerOpen(true)}
                  className="p-1.5 bg-[#14161A] hover:bg-[#252830] border border-[#2A2D35] rounded-lg text-[#E4E6EB] hover:text-[#3B82C4] transition-colors flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                >
                  <Calendar size={14} className="text-[#3B82C4]" /> Cambiar
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider">
                3. Ubicación y Elemento Afectado
              </span>
              <button
                type="button"
                onClick={() => setIsHierarchyOpen(true)}
                className="px-3 py-1.5 bg-[#3B82C4] hover:bg-[#2F6DA6] text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <Building size={14} /> Elegir Edificio y Elemento
              </button>
            </div>

            {selectedBuildingName ? (
              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35]">
                  <span className="text-[10px] text-[#8B8FA8] flex items-center gap-1 mb-0.5"><Building size={12} className="text-[#3B82C4]" /> Edificio</span>
                  <span className="font-semibold text-[#E4E6EB] truncate block">{selectedBuildingName}</span>
                </div>
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#2A2D35]">
                  <span className="text-[10px] text-[#8B8FA8] flex items-center gap-1 mb-0.5"><Layers size={12} className="text-[#3B82C4]" /> Planta</span>
                  <span className="font-semibold text-[#E4E6EB] truncate block">{selectedFloor}</span>
                </div>
                <div className="p-2.5 bg-[#14161A] rounded-lg border border-[#4C9A6A]/30 bg-[#4C9A6A]/5">
                  <span className="text-[10px] text-[#4C9A6A] flex items-center gap-1 mb-0.5 font-semibold"><Cpu size={12} /> Elemento</span>
                  <span className="font-bold text-[#E4E6EB] truncate block">{selectedElement}</span>
                </div>
              </div>
            ) : (
              <div
                onClick={() => setIsHierarchyOpen(true)}
                className="p-4 border-2 border-dashed border-[#2A2D35] hover:border-[#3B82C4] rounded-xl text-center cursor-pointer transition-colors text-xs text-[#8B8FA8]"
              >
                Haz clic en <strong className="text-[#E4E6EB]">"Elegir Edificio y Elemento"</strong> para guiar la selección en 4 pasos.
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block">
                Tipo de Mantenimiento
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMaintenanceType('correctivo')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    maintenanceType === 'correctivo'
                      ? 'bg-[#E07B3A]/20 border-[#E07B3A] text-white shadow-sm'
                      : 'bg-[#14161A] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                  }`}
                >
                  <Radio size={14} className={maintenanceType === 'correctivo' ? 'text-[#E07B3A]' : ''} />
                  Correctivo
                </button>
                <button
                  type="button"
                  onClick={() => setMaintenanceType('preventivo')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    maintenanceType === 'preventivo'
                      ? 'bg-[#3B82C4]/20 border-[#3B82C4] text-white shadow-sm'
                      : 'bg-[#14161A] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                  }`}
                >
                  <Radio size={14} className={maintenanceType === 'preventivo' ? 'text-[#3B82C4]' : ''} />
                  Preventivo
                </button>
              </div>
            </div>

            <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2">
              <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block">
                Tipo de Síntoma
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { value: 'alarma', label: 'Alarma', icon: TriangleAlert, color: '#DC4C3E' },
                  { value: 'averia', label: 'Avería', icon: Wrench, color: '#E5A83B' },
                  { value: 'sabotaje', label: 'Sabotaje', icon: ShieldAlert, color: '#9B51E0' },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = symptomType === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setSymptomType(item.value as "alarma" | "averia" | "sabotaje")}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all text-xs font-semibold cursor-pointer ${
                        isSelected
                          ? 'text-white shadow-sm'
                          : 'bg-[#14161A] border-[#2A2D35] text-[#8B8FA8] hover:text-[#E4E6EB]'
                      }`}
                      style={isSelected ? { borderColor: item.color, backgroundColor: `${item.color}25` } : {}}
                    >
                      <Icon size={16} style={{ color: isSelected ? item.color : '#8B8FA8' }} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2.5">
            <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block">
              Severidad Dinámico
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SEVERITIES.map((s) => {
                const isSelected = severity === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSeverity(s.value)}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#3B82C4] bg-[#3B82C4]/15 shadow-sm'
                        : 'bg-[#14161A] border-[#2A2D35] hover:border-[#3B82C4]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="text-xs font-bold text-[#E4E6EB] flex items-center gap-1">
                        <span>{s.icon}</span> {s.label}
                      </span>
                      {isSelected && <Check size={12} className="text-[#3B82C4]" />}
                    </div>
                    <span className="text-[10px] text-[#8B8FA8] leading-tight block">{s.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-[#1E2126] p-4 rounded-xl border border-[#2A2D35] space-y-2">
            <span className="text-[11px] font-bold text-[#8B8FA8] uppercase tracking-wider block">
              Descripción Detallada del Síntoma
            </span>
            <textarea
              required
              rows={3}
              value={symptomText}
              onChange={(e) => setSymptomText(e.target.value)}
              placeholder="Describe lo sucedido, zona exacta o detalles relevantes..."
              className="w-full bg-[#14161A] border border-[#2A2D35] rounded-xl p-3 text-xs text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-[#2A2D35]">
          <Button variant="secondary" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            variant="primary"
            disabled={!isFormValid || createMutation.isPending}
            onClick={() => createMutation.mutate()}
          >
            {createMutation.isPending ? 'Registrando...' : 'Generar Incidencia'}
          </Button>
        </div>
      </div>

      <DateTimePickerPopup
        isOpen={isDatePickerOpen}
        value={affectedDate}
        onClose={() => setIsDatePickerOpen(false)}
        onChange={(d: Date) => setAffectedDate(d)}
      />

      <BuildingHierarchyModal
        isOpen={isHierarchyOpen}
        catalog={catalog || undefined}
        onClose={() => setIsHierarchyOpen(false)}
        onSelect={(res: BuildingHierarchySelection) => {
          setSelectedBuildingId(res.building.id);
          setSelectedBuildingName(res.building.name);
          setSelectedFloor(res.floor);
          setSelectedElement(res.element);
          setIsHierarchyOpen(false);
        }}
      />
    </div>
  );
}







