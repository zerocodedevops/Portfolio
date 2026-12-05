import { useState, useMemo, useEffect, useRef } from 'react';
import {
  MapPin,
  Building as BuildingIcon,
  Layers,
  Cpu,
  ChevronRight,
  Check,
  X,
  Search,
  ArrowUpDown,
} from 'lucide-react';
import type { IncidentCatalog, Building } from '../types';

export interface BuildingHierarchySelection {
  province: string;
  building: Building;
  floor: string;
  element: string;
}

interface BuildingHierarchyModalProps {
  isOpen: boolean;
  onClose: () => void;
  catalog?: IncidentCatalog;
  initialSelection?: Partial<BuildingHierarchySelection>;
  onSelect: (selection: BuildingHierarchySelection) => void;
}

export function BuildingHierarchyModal({
  isOpen,
  onClose,
  catalog,
  initialSelection,
  onSelect,
}: BuildingHierarchyModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Pasos: 1 = Provincia, 2 = Edificio, 3 = Planta, 4 = Elemento
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  const [selectedProvince, setSelectedProvince] = useState<string>(initialSelection?.province || '');
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(initialSelection?.building || null);
  const [selectedFloor, setSelectedFloor] = useState<string>(initialSelection?.floor || '');
  const [selectedElement, setSelectedElement] = useState<string>(initialSelection?.element || '');

  const [searchTerm, setSearchTerm] = useState('');

  // Sincronizar si cambia initialSelection al abrir
  useEffect(() => {
    if (isOpen) {
      if (initialSelection?.building) {
        setSelectedProvince(initialSelection.province || initialSelection.building.region || '');
        setSelectedBuilding(initialSelection.building);
        setSelectedFloor(initialSelection.floor || '');
        setSelectedElement(initialSelection.element || '');
        setStep(4);
      } else {
        setStep(1);
        setSelectedProvince('');
        setSelectedBuilding(null);
        setSelectedFloor('');
        setSelectedElement('');
      }
      setSearchTerm('');
    }
  }, [isOpen, initialSelection]);

  // Lista de provincias ordenadas A-Z
  const provinces = useMemo(() => {
    if (!catalog?.provinces) return [];
    return [...catalog.provinces].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [catalog]);

  // Edificios filtrados por provincia seleccionada, ordenados A-Z
  const buildingsForProvince = useMemo(() => {
    if (!selectedProvince || !catalog?.provinces) return [];
    const prov = catalog.provinces.find((p) => p.name.toLowerCase() === selectedProvince.toLowerCase());
    if (!prov) return [];
    return [...prov.buildings].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }, [selectedProvince, catalog]);

  // Plantas ordenadas de abajo hacia arriba
  const floors = useMemo(() => {
    if (catalog?.floors && catalog.floors.length > 0) {
      return catalog.floors;
    }
    return [
      'Sótano -3',
      'Sótano -2',
      'Sótano -1',
      'Planta Baja',
      'Planta 1',
      'Planta 2',
      'Planta 3',
      'Planta 4',
      'Planta 5',
      'Planta 6',
      'Ático / Cubierta',
    ];
  }, [catalog]);

  // Elementos afectados ordenados A-Z
  const elements = useMemo(() => {
    const defaultElements = [
      'ATEX',
      'Cámara',
      'Central de incendios',
      'Cerradura',
      'Contacto magnético',
      'Detector de inundación',
      'Videograbador',
      'Volumétrico',
    ];
    const source = catalog?.elements?.length ? catalog.elements : defaultElements;
    return [...source].sort((a, b) => a.localeCompare(b, 'es'));
  }, [catalog]);

  if (!isOpen) return null;

  const handleSelectProvince = (provName: string) => {
    setSelectedProvince(provName);
    setSelectedBuilding(null);
    setSelectedFloor('');
    setSelectedElement('');
    setSearchTerm('');
    setStep(2);
  };

  const handleSelectBuilding = (b: Building) => {
    setSelectedBuilding(b);
    setSelectedFloor('');
    setSelectedElement('');
    setSearchTerm('');
    setStep(3);
  };

  const handleSelectFloor = (floor: string) => {
    setSelectedFloor(floor);
    setSelectedElement('');
    setSearchTerm('');
    setStep(4);
  };

  const handleSelectElement = (elem: string) => {
    setSelectedElement(elem);
    if (selectedProvince && selectedBuilding && selectedFloor) {
      onSelect({
        province: selectedProvince,
        building: selectedBuilding,
        floor: selectedFloor,
        element: elem,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="w-full max-w-xl bg-[#14161A] border border-[#2A2D35] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-4 bg-[#1E2126] border-b border-[#2A2D35] flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#3B82C4]/20 rounded-xl text-[#3B82C4]">
              <BuildingIcon size={20} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#E4E6EB]">Seleccionar Ubicación y Elemento</h2>
              <p className="text-[11px] text-[#8B8FA8]">Paso {step} de 4: {
                step === 1 ? 'Provincia' : step === 2 ? 'Edificio' : step === 3 ? 'Planta' : 'Elemento Afectado'
              }</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Breadcrumb / Step Indicator */}
        <div className="bg-[#181B20] px-4 py-2.5 border-b border-[#2A2D35] flex items-center gap-2 overflow-x-auto text-xs">
          <button
            type="button"
            onClick={() => setStep(1)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
              step === 1
                ? 'bg-[#3B82C4] text-white font-medium shadow-sm'
                : selectedProvince
                ? 'text-[#E4E6EB] hover:bg-[#252830]'
                : 'text-[#55596B]'
            }`}
          >
            <MapPin size={13} />
            <span>{selectedProvince || '1. Provincia'}</span>
          </button>

          <ChevronRight size={14} className="text-[#3E424D] shrink-0" />

          <button
            type="button"
            disabled={!selectedProvince}
            onClick={() => selectedProvince && setStep(2)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
              step === 2
                ? 'bg-[#3B82C4] text-white font-medium shadow-sm'
                : selectedBuilding
                ? 'text-[#E4E6EB] hover:bg-[#252830]'
                : 'text-[#55596B]'
            } disabled:opacity-40 disabled:hover:bg-transparent`}
          >
            <BuildingIcon size={13} />
            <span>{selectedBuilding?.name || '2. Edificio'}</span>
          </button>

          <ChevronRight size={14} className="text-[#3E424D] shrink-0" />

          <button
            type="button"
            disabled={!selectedBuilding}
            onClick={() => selectedBuilding && setStep(3)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
              step === 3
                ? 'bg-[#3B82C4] text-white font-medium shadow-sm'
                : selectedFloor
                ? 'text-[#E4E6EB] hover:bg-[#252830]'
                : 'text-[#55596B]'
            } disabled:opacity-40 disabled:hover:bg-transparent`}
          >
            <Layers size={13} />
            <span>{selectedFloor || '3. Planta'}</span>
          </button>

          <ChevronRight size={14} className="text-[#3E424D] shrink-0" />

          <button
            type="button"
            disabled={!selectedFloor}
            onClick={() => selectedFloor && setStep(4)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
              step === 4
                ? 'bg-[#3B82C4] text-white font-medium shadow-sm'
                : selectedElement
                ? 'text-[#E4E6EB] hover:bg-[#252830]'
                : 'text-[#55596B]'
            } disabled:opacity-40 disabled:hover:bg-transparent`}
          >
            <Cpu size={13} />
            <span>{selectedElement || '4. Elemento'}</span>
          </button>
        </div>

        {/* Buscador Rápido */}
        <div className="p-3 bg-[#14161A] border-b border-[#2A2D35]">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#55596B]" />
            <input
              type="text"
              placeholder={`Filtrar ${
                step === 1 ? 'provincias' : step === 2 ? 'edificios' : step === 3 ? 'plantas' : 'elementos'
              }...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-[#1E2126] border border-[#2A2D35] rounded-lg text-xs text-[#E4E6EB] placeholder-[#55596B] focus:outline-none focus:border-[#3B82C4]"
            />
          </div>
        </div>

        {/* Contenido según el Paso Activo */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {step === 1 && (
            <div className="grid grid-cols-2 gap-2.5">
              {provinces
                .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((prov) => {
                  const isSelected = selectedProvince.toLowerCase() === prov.name.toLowerCase();
                  return (
                    <button
                      key={prov.name}
                      type="button"
                      onClick={() => handleSelectProvince(prov.name)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all group ${
                        isSelected
                          ? 'bg-[#3B82C4]/20 border-[#3B82C4] text-[#E4E6EB]'
                          : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:border-[#3B82C4]/50 hover:text-[#E4E6EB]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <MapPin size={16} className={isSelected ? 'text-[#3B82C4]' : 'text-[#55596B] group-hover:text-[#3B82C4]'} />
                        <div>
                          <span className="font-semibold text-xs text-[#E4E6EB] block">{prov.name}</span>
                          <span className="text-[10px] text-[#55596B]">{prov.buildings.length} edificio(s)</span>
                        </div>
                      </div>
                      <ChevronRight size={14} className="text-[#55596B] group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  );
                })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1 text-[11px] text-[#8B8FA8]">
                <span>Edificios en <strong>{selectedProvince}</strong> (Orden A-Z):</span>
                <span className="font-mono">{buildingsForProvince.length} disponibles</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {buildingsForProvince
                  .filter((b) => b.name.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((b) => {
                    const isSelected = selectedBuilding?.id === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleSelectBuilding(b)}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all group ${
                          isSelected
                            ? 'bg-[#3B82C4]/20 border-[#3B82C4] text-[#E4E6EB]'
                            : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:border-[#3B82C4]/50 hover:text-[#E4E6EB]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <BuildingIcon size={16} className={isSelected ? 'text-[#3B82C4]' : 'text-[#55596B] group-hover:text-[#3B82C4]'} />
                          <div>
                            <span className="font-semibold text-xs text-[#E4E6EB] block">{b.name}</span>
                            {b.address && <span className="text-[10px] text-[#55596B] truncate block max-w-xs">{b.address}</span>}
                          </div>
                        </div>
                        <ChevronRight size={14} className="text-[#55596B] group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1 text-[11px] text-[#8B8FA8]">
                <span>Plantas en <strong>{selectedBuilding?.name}</strong> (De abajo a arriba):</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[#3B82C4]">
                  <ArrowUpDown size={11} /> Vertical
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {floors
                  .filter((f) => f.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((floor) => {
                    const isSelected = selectedFloor === floor;
                    return (
                      <button
                        key={floor}
                        type="button"
                        onClick={() => handleSelectFloor(floor)}
                        className={`p-2.5 rounded-xl border text-center flex flex-col items-center justify-center gap-1 transition-all group ${
                          isSelected
                            ? 'bg-[#3B82C4]/20 border-[#3B82C4] text-white font-bold'
                            : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:border-[#3B82C4]/50 hover:text-[#E4E6EB]'
                        }`}
                      >
                        <Layers size={14} className={isSelected ? 'text-[#3B82C4]' : 'text-[#55596B] group-hover:text-[#3B82C4]'} />
                        <span className="text-xs font-medium">{floor}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between pb-1 text-[11px] text-[#8B8FA8]">
                <span>Elemento afectado en <strong>{selectedFloor}</strong> (Orden alfabético A-Z):</span>
                <span className="font-mono">{elements.length} elementos</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {elements
                  .filter((el) => el.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map((el) => {
                    const isSelected = selectedElement.toLowerCase() === el.toLowerCase();
                    return (
                      <button
                        key={el}
                        type="button"
                        onClick={() => handleSelectElement(el)}
                        className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all group ${
                          isSelected
                            ? 'bg-[#4C9A6A]/20 border-[#4C9A6A] text-[#E4E6EB]'
                            : 'bg-[#1E2126] border-[#2A2D35] text-[#8B8FA8] hover:border-[#4C9A6A]/50 hover:text-[#E4E6EB]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Cpu size={16} className={isSelected ? 'text-[#4C9A6A]' : 'text-[#55596B] group-hover:text-[#4C9A6A]'} />
                          <span className="font-semibold text-xs text-[#E4E6EB]">{el}</span>
                        </div>
                        {isSelected ? (
                          <Check size={16} className="text-[#4C9A6A]" />
                        ) : (
                          <ChevronRight size={14} className="text-[#55596B] group-hover:translate-x-0.5 transition-transform" />
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#1E2126] border-t border-[#2A2D35] flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 bg-transparent hover:bg-[#252830] text-[#8B8FA8] rounded-lg text-xs transition-colors"
          >
            Cancelar
          </button>
          <div className="flex gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                className="px-3 py-1.5 bg-[#252830] hover:bg-[#2E323D] text-[#E4E6EB] rounded-lg text-xs font-medium transition-colors"
              >
                Paso Anterior
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
