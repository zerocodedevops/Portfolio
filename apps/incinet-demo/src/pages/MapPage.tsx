import { useState, useEffect, useRef, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Building, PhoneCall, ShieldCheck } from 'lucide-react';
import { incidentsApi } from '../api/incidents';
import type { Building as BuildingType, Incident } from '../types';
function buildingPosition({ latitude, longitude }: BuildingType): L.LatLngTuple | null {
  if (typeof latitude !== 'number' || typeof longitude !== 'number' ||
      Math.abs(latitude) > 90 || Math.abs(longitude) > 180 ||
      !Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return [latitude, longitude];
}

export function MapPage() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  const [selectedBuilding, setSelectedBuilding] = useState<BuildingType | null>(null);
  const [tileError, setTileError] = useState(false);

  // Catálogo con edificios
  const { data: catalog } = useQuery({
    queryKey: ['incident-catalog'],
    queryFn: () => incidentsApi.getCatalog(),
  });

  // Incidencias activas
  const { data: activeIncidents } = useQuery({
    queryKey: ['incidents-active-map'],
    queryFn: () => incidentsApi.list({ statuses: ['activa', 'pospuesta', 'pendiente_validacion'] }),
    refetchInterval: 30000,
  });

  const allBuildings = useMemo(() => catalog?.provinces?.flatMap((p) => p.buildings) || [], [catalog?.provinces]);

  const incidentsByBuilding = useMemo(() => (activeIncidents?.data || []).reduce(
    (acc: Record<string, Incident[]>, inc: Incident) => {
      if (!acc[inc.buildingId]) acc[inc.buildingId] = [];
      acc[inc.buildingId].push(inc);
      return acc;
    },
    {},
  ), [activeIncidents?.data]);
  const mapBounds = useMemo(() => L.latLngBounds(
    allBuildings.flatMap((building) => {
      const position = buildingPosition(building);
      return position ? [position] : [];
    }),
  ), [allBuildings]);

  // Inicializar mapa Leaflet
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const container = mapContainerRef.current;
    const map = L.map(container, {
      center: [40.4168, -3.7038], // Madrid por defecto
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    });

    const tiles = L.tileLayer('https://tms-ign-base.idee.es/1.0.0/IGNBaseTodo/{z}/{x}/{-y}.jpeg', {
      maxZoom: 19,
    });
    tiles.on('load', () => {
      setTileError(!tiles.getContainer()?.querySelector('.leaflet-tile-loaded'));
    });
    tiles.addTo(map);
    const resizeObserver = new ResizeObserver(() => map.invalidateSize({ pan: false }));
    resizeObserver.observe(container);

    const markersGroup = L.layerGroup().addTo(map);
    markersRef.current = markersGroup;

    mapInstanceRef.current = map;

    return () => {
      resizeObserver.disconnect();
      tiles.off();
      map.remove();
      mapInstanceRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapBounds.isValid()) {
      mapInstanceRef.current?.fitBounds(mapBounds, { padding: [28, 28], maxZoom: 13 });
    }
  }, [mapBounds]);

  // Actualizar pines en el mapa
  useEffect(() => {
    if (!mapInstanceRef.current || !markersRef.current) return;

    markersRef.current.clearLayers();

    allBuildings.forEach((b) => {
      const position = buildingPosition(b);
      if (!position) return;

      const incs = incidentsByBuilding[b.id] || [];
      const hasCritical = incs.some((i) => i.severity === 'critica' || i.type === 'alarma' || i.type === 'sabotaje');
      const hasWarning = incs.length > 0;

      const color = hasCritical ? '#DC4C3E' : hasWarning ? '#E5A83B' : '#4C9A6A';

      const pin = document.createElement('span');
      pin.className = 'flex size-7 items-center justify-center rounded-full border-[3px] border-[#1E2126] text-[11px] font-bold text-white';
      pin.style.backgroundColor = color;
      pin.style.boxShadow = `0 4px 14px ${color}80`;
      pin.textContent = incs.length > 0 ? String(incs.length) : '✓';
      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: pin,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(position, { icon: customIcon, title: b.name });
      marker.on('add', () => marker.getElement()?.setAttribute('aria-label', b.name));

      const tooltip = document.createElement('span');
      tooltip.textContent = b.name + ' · ' + (hasWarning ? incs.length + ' incidencias en curso' : 'Operativo');
      tooltip.style.color = color;
      marker.bindTooltip(tooltip, { direction: 'top', offset: [0, -10] });

      marker.on('click', () => {
        setSelectedBuilding(b);
        mapInstanceRef.current?.flyTo(position, 16, { duration: 1.2 });
      });

      marker.addTo(markersRef.current!);
    });
  }, [allBuildings, incidentsByBuilding]);

  const handleSelectBuildingFromList = (b: BuildingType) => {
    setSelectedBuilding(b);
    const position = buildingPosition(b);
    if (position) mapInstanceRef.current?.flyTo(position, 16, { duration: 1.2 });
  };

  const showAllBuildings = () => {
    setSelectedBuilding(null);
    if (mapBounds.isValid()) {
      mapInstanceRef.current?.fitBounds(mapBounds, { padding: [28, 28], maxZoom: 13 });
    }
  };

  const selectedBuildingIncidents = selectedBuilding ? incidentsByBuilding[selectedBuilding.id] || [] : [];
  const criticalCount = selectedBuildingIncidents.filter((i) => i.severity === 'critica' || i.type === 'alarma' || i.type === 'sabotaje').length;
  const highCount = selectedBuildingIncidents.filter((i) => i.severity === 'alta').length;
  const standardCount = selectedBuildingIncidents.filter((i) => i.severity === 'media' || i.severity === 'baja').length;

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A]">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#E4E6EB]">Mapa de Activos e Inmuebles</h1>
          <p className="text-xs text-[#8B8FA8] mt-0.5">
            Ubicaciones y alarmas ficticias de la sesión
          </p>
        </div>

        <span className="text-xs text-[#8B8FA8]">{allBuildings.length} inmuebles · ubicaciones ficticias</span>
      </div>

      {/* Contenedor Principal: Mapa a la izquierda + Panel a la derecha */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[550px]">
        {/* Mapa GPS Interactivo */}
        <div className="lg:col-span-2 bg-[#1E2126] border border-[#2A2D35] rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
          <div ref={mapContainerRef} role="region" aria-label="Mapa de inmuebles" className="w-full h-full min-h-[500px] z-10 !bg-[#232936] [background-image:linear-gradient(to_right,#343c4a_1px,transparent_1px),linear-gradient(to_bottom,#343c4a_1px,transparent_1px)] [background-size:36px_36px]" />

          <div className="absolute right-3 top-3 z-20 flex flex-col divide-y divide-slate-300 rounded border border-slate-300 bg-white text-black shadow">
            <button type="button" aria-label="Acercar mapa" onClick={() => mapInstanceRef.current?.zoomIn()} className="size-8 text-lg font-bold">+</button>
            <button type="button" aria-label="Alejar mapa" onClick={() => mapInstanceRef.current?.zoomOut()} className="size-8 text-lg font-bold">−</button>
          </div>
          <p className="absolute bottom-0 right-0 z-20 bg-white/90 px-1.5 text-[10px] text-slate-800">
            Mapa Base de España · © <a href="https://www.scne.es/" className="underline">CC BY 4.0 scne.es</a>
          </p>

          {tileError && (
            <p role="status" className="absolute left-4 right-16 top-4 z-20 rounded-lg bg-[#14161A]/95 p-2 text-xs text-[#E4E6EB]">
              No se pudo cargar el mapa base. Los marcadores siguen activos.
            </p>
          )}

          {/* Leyenda flotante sobre el mapa */}
          <div className="absolute bottom-8 left-4 z-20 bg-[#14161A]/90 backdrop-blur-md border border-[#2A2D35] px-3.5 py-2.5 rounded-xl shadow-xl flex flex-wrap items-center gap-4 text-xs font-medium">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#4C9A6A]" /> Normal</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#E5A83B]" /> Averías</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#DC4C3E] animate-pulse" /> Alarmas / Críticas</span>
          </div>
        </div>

        {/* Panel Lateral: Tarjeta Resumen de Inmueble o Listado */}
        <div className="bg-[#1E2126] border border-[#2A2D35] rounded-2xl p-5 flex flex-col shadow-xl overflow-hidden">
          {selectedBuilding ? (
            <div className="space-y-4 flex-1 flex flex-col overflow-y-auto pr-1">
              {/* Encabezado Inmueble */}
              <div className="flex justify-between items-start border-b border-[#2A2D35] pb-3 shrink-0">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#3B82C4] tracking-wider block">Inmueble Seleccionado</span>
                  <h2 className="text-lg font-bold text-[#E4E6EB]">{selectedBuilding.name}</h2>
                  <p className="text-xs text-[#8B8FA8]">{selectedBuilding.address || selectedBuilding.region || 'Madrid'}</p>
                </div>
                <button
                  onClick={showAllBuildings}
                  className="text-xs text-[#3B82C4] hover:underline cursor-pointer font-medium"
                >
                  Ver todos
                </button>
              </div>

              {/* TARJETA DE RESUMEN DEL INMUEBLE */}
              <div className="bg-[#14161A] p-4 rounded-xl border border-[#2A2D35] space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#E4E6EB] flex items-center gap-1.5">
                    <Building size={15} className="text-[#3B82C4]" /> Ficha Técnica
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                    criticalCount > 0 ? 'bg-[#DC4C3E]/15 text-[#DC4C3E] border-[#DC4C3E]/30' :
                    selectedBuildingIncidents.length > 0 ? 'bg-[#E5A83B]/15 text-[#E5A83B] border-[#E5A83B]/30' :
                    'bg-[#4C9A6A]/15 text-[#4C9A6A] border-[#4C9A6A]/30'
                  }`}>
                    {criticalCount > 0 ? 'Alerta Crítica' : selectedBuildingIncidents.length > 0 ? 'Averías en Curso' : 'Operativo'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-[#1E2126] p-2 rounded-lg border border-[#2A2D35]">
                    <span className="text-[10px] text-[#8B8FA8] block">Plantas</span>
                    <span className="font-semibold text-[#E4E6EB]">
                      {selectedBuilding.floors?.length ? `${selectedBuilding.floors.length} plantas` : 'Sin configurar'}
                    </span>
                  </div>
                  <div className="bg-[#1E2126] p-2 rounded-lg border border-[#2A2D35]">
                    <span className="text-[10px] text-[#8B8FA8] block">Provincia</span>
                    <span className="font-semibold text-[#E4E6EB]">{selectedBuilding.region || '—'}</span>
                  </div>
                </div>

                {/* KPIs de Incidencias del Edificio */}
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div className="text-center p-2 rounded-lg bg-[#DC4C3E]/10 border border-[#DC4C3E]/20">
                    <span className="text-[10px] text-[#DC4C3E] block font-bold">Críticas</span>
                    <span className="text-sm font-extrabold text-[#DC4C3E]">{criticalCount}</span>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-[#E5A83B]/10 border border-[#E5A83B]/20">
                    <span className="text-[10px] text-[#E5A83B] block font-bold">Altas</span>
                    <span className="text-sm font-extrabold text-[#E5A83B]">{highCount}</span>
                  </div>
                  <div className="text-center p-2 rounded-lg bg-[#3B82C4]/10 border border-[#3B82C4]/20">
                    <span className="text-[10px] text-[#3B82C4] block font-bold">Normales</span>
                    <span className="text-sm font-extrabold text-[#3B82C4]">{standardCount}</span>
                  </div>
                </div>
              </div>

                            {/* DIRECTORIO DE CONTACTOS DE EMERGENCIA DEL INMUEBLE */}
              <div className="bg-[#14161A] p-3.5 rounded-xl border border-[#2A2D35] space-y-2.5 shrink-0">
                <span className="text-xs font-bold text-[#E4E6EB] flex items-center gap-1.5">
                  <PhoneCall size={14} className="text-[#4C9A6A]" /> Contactos de Emergencia & Seguridad
                </span>
                <div className="grid grid-cols-1 gap-2 text-[11px]">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#1E2126] border border-[#2A2D35]">
                    <div>
                      <span className="text-[#E4E6EB] font-semibold block">Conserjería & Seguridad 24h</span>
                      <span className="text-[#8B8FA8] text-[10px]">Puesto de Control Central</span>
                    </div>
                    <span className="px-2.5 py-1 bg-[#3B82C4]/20 hover:bg-[#3B82C4]/30 text-[#3B82C4] border border-[#3B82C4]/40 rounded-md font-mono text-[10px] font-bold transition-colors">Contacto simulado</span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-[#1E2126] border border-[#2A2D35]">
                    <div>
                      <span className="text-[#E4E6EB] font-semibold block">Técnico Facility de Guardia</span>
                      <span className="text-[#8B8FA8] text-[10px]">Climatización / Baja Tensión</span>
                    </div>
                    <span className="px-2.5 py-1 bg-[#4C9A6A]/20 hover:bg-[#4C9A6A]/30 text-[#4C9A6A] border border-[#4C9A6A]/40 rounded-md font-mono text-[10px] font-bold transition-colors">Contacto simulado</span>
                  </div>
                </div>
              </div>

              {/* Lista de incidencias activas en el edificio */}
              <div className="flex-1 flex flex-col min-h-0">
                <span className="text-xs font-bold uppercase text-[#8B8FA8] tracking-wider mb-2 block">
                  Incidencias en Curso ({selectedBuildingIncidents.length})
                </span>

                <div className="space-y-2">
                  {selectedBuildingIncidents.length === 0 ? (
                    <div className="p-6 text-center text-[#55596B] text-xs flex flex-col items-center justify-center">
                      <ShieldCheck size={32} className="text-[#4C9A6A] mb-2" />
                      Edificio sin incidencias ni alarmas activas.
                    </div>
                  ) : (
                    selectedBuildingIncidents.map((inc) => (
                      <div key={inc.id} className="p-3 bg-[#14161A] rounded-xl border border-[#2A2D35] text-xs space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="font-mono font-bold text-[#3B82C4]">{inc.code || inc.id.split('-')[0]}</span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] uppercase font-bold bg-[#DC4C3E]/20 text-[#DC4C3E]">
                            {inc.severity}
                          </span>
                        </div>
                        <div className="text-[#E4E6EB] font-medium">{inc.element || 'General'} (Planta: {inc.floor || '-'})</div>
                        <p className="text-[#8B8FA8] text-[11px] line-clamp-2">{inc.symptomText}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="border-b border-[#2A2D35] pb-3 mb-3">
                <span className="text-xs font-bold uppercase text-[#8B8FA8] tracking-wider block">
                  Listado de Inmuebles ({allBuildings.length})
                </span>
                <span className="text-[11px] text-[#55596B]">Haz clic en cualquiera para centrar el GPS y abrir la tarjeta resumen</span>
              </div>

              <div className="flex-1 max-h-[500px] overflow-y-auto space-y-2 pr-1">
                {allBuildings.map((b) => {
                  const bIncidents = incidentsByBuilding[b.id] || [];
                  const hasCritical = bIncidents.some((i) => i.severity === 'critica' || i.type === 'alarma' || i.type === 'sabotaje');
                  const hasWarnings = bIncidents.length > 0;
                  const statusColor = hasCritical ? '#DC4C3E' : hasWarnings ? '#E5A83B' : '#4C9A6A';

                  return (
                    <button
                      type="button"
                      key={b.id}
                      onClick={() => handleSelectBuildingFromList(b)}
                      className="w-full p-3 text-left bg-[#14161A] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#3B82C4] rounded-xl text-xs cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div>
                        <span className="font-semibold text-[#E4E6EB] block">{b.name}</span>
                        <span className="text-[11px] text-[#8B8FA8]">{b.region || 'Madrid'} · {b.floors?.length ? `${b.floors.length} plantas` : 'Sin config'}</span>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                        style={{ backgroundColor: `${statusColor}20`, color: statusColor, border: `1px solid ${statusColor}40` }}
                      >
                        {hasCritical ? '🚨 Alarma' : hasWarnings ? `${bIncidents.length} Averías` : '✅ OK'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}







