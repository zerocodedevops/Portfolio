import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
  Maximize,
  Minimize,
  TriangleAlert,
  Flame,
  ShieldAlert,
  Activity,
  Building,
  Volume2,
  VolumeX,
  CheckCircle2,
  Clock,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';

import { incidentsApi } from '../api/incidents';
import { dashboardApi } from '../api/dashboard';
import { useIncidentEvents } from '../hooks/useIncidentEvents';
import { PageLoader } from '../components/ui/PageLoader';
import type { Incident } from '../types';

const STATUS_COLORS: Record<string, string> = {
  activa: '#DC4C3E',
  pospuesta: '#E5A83B',
  pendiente_validacion: '#3B82C4',
  cerrada: '#4C9A6A',
};

const STATUS_LABELS: Record<string, string> = {
  activa: 'Activas',
  pospuesta: 'Pospuestas',
  pendiente_validacion: 'Pend. Validación',
};
const DEPARTMENT_CONFIG: Record<string, { label: string; color: string }> = {
  cis: { label: 'CIS', color: '#4D7EFF' },
  seguridad: { label: 'Seguridad', color: '#E5A83B' },
  pci: { label: 'PCI', color: '#DC4C3E' },
  inmobiliario: { label: 'Inmobiliario', color: '#9B51E0' },
};

const SEVERITY_CONFIG: Record<string, { label: string; color: string }> = {
  baja: { label: 'Baja', color: '#4C9A6A' },       // Verde
  media: { label: 'Media', color: '#3B82C4' },     // Azul
  alta: { label: 'Alta', color: '#E5A83B' },       // Naranja
  critica: { label: 'Crítica', color: '#DC4C3E' }, // Rojo
};


function LiveClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-right">
      <div className="text-2xl font-black font-mono tracking-wider text-[#3B82C4]">
        {format(time, 'HH:mm:ss')}
      </div>
      <div className="text-[10px] text-[#8B8FA8] uppercase font-mono tracking-widest">
        {format(time, "EEEE, d 'de' MMMM", { locale: es })}
      </div>
    </div>
  );
}

export function ControlRoomPage() {
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // SSE en tiempo real y detección de estado de conexión
  const { isConnected: isSseConnected } = useIncidentEvents({ soundEnabled });
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Consultar todas las incidencias abiertas para Sala de Control
  const { data: incidents, isLoading: isLoadingIncidents, isError: isIncidentsError } = useQuery({
    queryKey: ['control-room-incidents'],
    queryFn: () =>
      incidentsApi.list({
        maintenanceTypes: ['correctivo'],
        statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
        limit: 1000,
        orderBy: 'createdAt',
        orderDirection: 'desc',
      }),
    refetchInterval: 5000,
  });

  // Consultar métricas y KPIs globales de incidencias
  const { data: kpis, isLoading: isLoadingKpis, isError: isKpisError } = useQuery({
    queryKey: ['dashboard-kpis'],
    queryFn: () => dashboardApi.getKPIs(),
    refetchInterval: 5000,
  });

  // Memoized Chart Datasets (declared BEFORE any early returns)
  const statusData = useMemo(() => {
    return (kpis?.byStatus || [])
      .filter((s) => s.status !== 'cerrada')
      .map((s) => ({
        name: s.status,
        label: STATUS_LABELS[s.status] || s.status,
        value: s.count,
      }));
  }, [kpis?.byStatus]);

  const departmentData = useMemo(() => {
    const deptCounts: Record<string, number> = {};
    (kpis?.byDomain || []).forEach((d) => {
      deptCounts[d.domain] = d.count;
    });

    return ['cis', 'seguridad', 'pci', 'inmobiliario'].map((key) => ({
      key,
      name: DEPARTMENT_CONFIG[key]?.label || key.toUpperCase(),
      value: deptCounts[key] || 0,
      color: DEPARTMENT_CONFIG[key]?.color || '#8B8FA8',
    }));
  }, [kpis?.byDomain]);

  const severityData = useMemo(() => {
    const sevCounts: Record<string, number> = {};
    (kpis?.bySeverity || []).forEach((s) => {
      sevCounts[s.severity] = s.count;
    });

    return ['baja', 'media', 'alta', 'critica'].map((key) => ({
      key,
      name: SEVERITY_CONFIG[key]?.label || key,
      value: sevCounts[key] || 0,
      color: SEVERITY_CONFIG[key]?.color || '#3B82C4',
    }));
  }, [kpis?.bySeverity]);


  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  const hasServerConnection = isOnline && (isSseConnected ?? true) && !isIncidentsError && !isKpisError;

  const allIncidents = incidents?.data || [];
  const criticalIncidents = allIncidents.filter((i: Incident) => i.severity === 'critica');
  const alarmIncidents = allIncidents.filter((i: Incident) => i.type === 'alarma' || i.type === 'sabotaje');
  const pendingValidation = allIncidents.filter((i: Incident) => i.status === 'pendiente_validacion');
  const activeIncidents = allIncidents;

  // Redirecciones
  const handleGoToCritical = () => {
    navigate({
      to: '/incidents',
      search: () => ({
        statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
        severities: ['critica'],
      }),
    });
  };

  const handleGoToAlarms = () => {
    navigate({
      to: '/incidents',
      search: () => ({
        statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
        types: ['alarma', 'sabotaje'],
      }),
    });
  };

  const handleGoToPendingValidation = () => {
    navigate({
      to: '/incidents',
      search: () => ({
        statuses: ['pendiente_validacion'],
      }),
    });
  };

  const handleGoToAllActive = () => {
    navigate({
      to: '/incidents',
      search: () => ({
        statuses: ['activa', 'pospuesta', 'pendiente_validacion'],
      }),
    });
  };

  const handleGoToClosedToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    navigate({
      to: '/incidents',
      search: () => ({
        statuses: ['cerrada'],
        updatedStartDate: today.toISOString(),
        updatedEndDate: endOfDay.toISOString(),
      }),
    });
  };

  const handleGoToTimeExceeded = () => {
    navigate({
      to: '/incidents',
      search: () => ({
        timeExceeded: 'true',
      }),
    });
  };

  const handleGoToScheduled = () => {
    navigate({ to: '/scheduled-maintenance' });
  };

  const totalActiveStatusCount = statusData.reduce((acc, curr) => acc + curr.value, 0);
  const maxSeverityValue = Math.max(...severityData.map((s) => s.value), 1);
  const totalSeverityCount = severityData.reduce((acc, curr) => acc + curr.value, 0);
  const totalDeptCount = departmentData.reduce((acc, curr) => acc + curr.value, 0);

  if (isLoadingIncidents || isLoadingKpis) {
    return <PageLoader />;
  }






  return (
    <div className="p-4 md:p-5 h-full min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-[#14161A] text-[#E4E6EB] gap-4 xl:gap-5">
      {/* Header Sala de Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E2126] px-5 py-3 rounded-2xl border border-[#2A2D35] shadow-xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[#DC4C3E]/20 text-[#DC4C3E] rounded-xl border border-[#DC4C3E]/30">
            <Activity size={24} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold tracking-wider text-[#E4E6EB] uppercase">
                SALA DE CONTROL 24/7
              </h1>
              {hasServerConnection ? (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#4C9A6A]/20 text-[#4C9A6A] border border-[#4C9A6A]/40 transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4C9A6A] animate-pulse" />
                  Sincronización en tiempo real activa
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#DC4C3E]/20 text-[#DC4C3E] border border-[#DC4C3E]/40 animate-pulse transition-colors">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DC4C3E]" />
                  Pérdida de conexión con el servidor
                </span>
              )}
            </div>
            <p className="text-[10px] text-[#8B8FA8] tracking-widest font-mono uppercase mt-0.5">
              CENTRO INTEGRAL DE SEGURIDAD (CIS) — MULTI-PROPIEDAD
            </p>
          </div>
        </div>

        {/* Reloj y Controles */}
        <div className="flex items-center gap-4">
          <LiveClock />

          <div className="flex items-center gap-2 border-l border-[#2A2D35] pl-4">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#1E2126] text-[#E4E6EB] border-[#2A2D35] hover:bg-[#252830]'
                  : 'bg-[#DC4C3E]/20 text-[#DC4C3E] border-[#DC4C3E]/40'
              }`}
              title={soundEnabled ? 'Silenciar Alertas' : 'Activar Alertas Sonoras'}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2.5 bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] rounded-xl text-[#8B8FA8] hover:text-[#E4E6EB] transition-colors cursor-pointer"
              title="Pantalla Completa (Videowall)"
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* FILA 1: Tarjetas Principales de Emergencias y Operativa */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-4">
        {/* Incidencias Críticas */}
        <div
          onClick={handleGoToCritical}
          className="bg-[#1E2126] hover:bg-[#252830] border-2 border-[#DC4C3E]/40 hover:border-[#DC4C3E] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#DC4C3E]/10 cursor-pointer transition-all group"
          title="Filtrar y ver todas las incidencias críticas en el listado de Incidencias"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#DC4C3E] group-hover:text-white transition-colors">
              INCIDENCIAS CRÍTICAS (8H)
            </span>
            <div className="text-4xl font-black text-[#DC4C3E] mt-1 font-mono">{criticalIncidents.length}</div>
          </div>
          <Flame size={36} className="text-[#DC4C3E] opacity-80 group-hover:scale-110 transition-transform" />
        </div>

        {/* Alarmas / Sabotajes */}
        <div
          onClick={handleGoToAlarms}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#E07B3A]/40 hover:border-[#E07B3A] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#E07B3A]/10 cursor-pointer transition-all group"
          title="Filtrar y ver todas las alarmas y sabotajes activos en el listado de Incidencias"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E07B3A] group-hover:text-white transition-colors">
              ALARMAS / SABOTAJES
            </span>
            <div className="text-4xl font-black text-[#E07B3A] mt-1 font-mono">{alarmIncidents.length}</div>
          </div>
          <TriangleAlert size={36} className="text-[#E07B3A] opacity-80 group-hover:scale-110 transition-transform" />
        </div>

        {/* Pendientes Validación CIS */}
        <div
          onClick={handleGoToPendingValidation}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#9B51E0]/40 hover:border-[#9B51E0] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#9B51E0]/10 cursor-pointer transition-all group"
          title="Filtrar y validar incidencias pendientes de cierre por el CIS"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#9B51E0] group-hover:text-white transition-colors">
              PENDIENTES VALIDACIÓN CIS
            </span>
            <div className="text-4xl font-black text-[#9B51E0] mt-1 font-mono">{pendingValidation.length}</div>
          </div>
          <ShieldAlert size={36} className="text-[#9B51E0] opacity-80 group-hover:scale-110 transition-transform" />
        </div>

        {/* Total Abiertas en Tiempo Real */}
        <div
          onClick={handleGoToAllActive}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#3B82C4]/40 hover:border-[#3B82C4] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#3B82C4]/10 cursor-pointer transition-all group"
          title="Ver todas las incidencias abiertas en tiempo real"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#3B82C4] group-hover:text-white transition-colors">
              TOTAL ABIERTAS EN TIEMPO REAL
            </span>
            <div className="text-4xl font-black text-[#3B82C4] mt-1 font-mono">{activeIncidents.length}</div>
          </div>
          <Building size={36} className="text-[#3B82C4] opacity-80 group-hover:scale-110 transition-transform" />
        </div>
      </div>

      {/* FILA 2: Tarjetas de Rendimiento y Mantenimiento (Mismo tamaño y proporción de 4 columnas) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 xl:gap-4">
        {/* Cerradas Hoy */}
        <div
          onClick={handleGoToClosedToday}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#4C9A6A] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#4C9A6A]/10 cursor-pointer transition-all group"
          title="Filtrar y ver las incidencias cerradas durante el día de hoy"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#4C9A6A]/20 text-[#4C9A6A] rounded-xl group-hover:scale-105 transition-transform">
              <CheckCircle2 size={26} />
            </div>
            <div>
              <p className="text-xs text-[#8B8FA8] uppercase font-bold tracking-wider group-hover:text-[#E4E6EB] transition-colors">
                CERRADAS HOY
              </p>
              <div className="text-3xl font-black text-[#E4E6EB] mt-0.5 font-mono">{kpis?.closedToday ?? 0}</div>
            </div>
          </div>
          <ChevronRight size={20} className="text-[#55596B] group-hover:text-[#4C9A6A] group-hover:translate-x-1 transition-all" />
        </div>

        {/* Tiempo Medio Res. */}
        <div className="bg-[#1E2126] border border-[#2A2D35] p-5 rounded-2xl flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#3B82C4]/20 text-[#3B82C4] rounded-xl">
              <Clock size={26} />
            </div>
            <div>
              <p className="text-xs text-[#8B8FA8] uppercase font-bold tracking-wider">
                TIEMPO MEDIO RES.
              </p>
              <div className="text-3xl font-black text-[#E4E6EB] mt-0.5 font-mono">
                {kpis?.avgResolutionHours != null ? `${kpis.avgResolutionHours}h` : 'N/A'}
              </div>
            </div>
          </div>
        </div>

        {/* Tiempo Excedido */}
        <div
          onClick={handleGoToTimeExceeded}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#DC4C3E] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#DC4C3E]/10 cursor-pointer transition-all group"
          title="Ver incidencias activas que han superado el tiempo límite de atención"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#DC4C3E]/20 text-[#DC4C3E] rounded-xl group-hover:scale-105 transition-transform">
              <TriangleAlert size={26} />
            </div>
            <div>
              <p className="text-xs text-[#8B8FA8] uppercase font-bold tracking-wider group-hover:text-[#DC4C3E] transition-colors">
                TIEMPO EXCEDIDO
              </p>
              <div className="text-3xl font-black text-[#DC4C3E] mt-0.5 font-mono">{kpis?.slaBreached ?? 0}</div>
            </div>
          </div>
          <ChevronRight size={20} className="text-[#55596B] group-hover:text-[#DC4C3E] group-hover:translate-x-1 transition-all" />
        </div>

        {/* Preventivos / PCI */}
        <div
          onClick={handleGoToScheduled}
          className="bg-[#1E2126] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#9B51E0] p-5 rounded-2xl flex items-center justify-between shadow-lg hover:shadow-xl hover:shadow-[#9B51E0]/10 cursor-pointer transition-all group"
          title="Ir al gestor de Trabajos Programados y Mantenimiento Preventivo"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-[#9B51E0]/20 text-[#9B51E0] rounded-xl group-hover:scale-105 transition-transform">
              <Layers size={26} />
            </div>
            <div>
              <p className="text-xs text-[#8B8FA8] uppercase font-bold tracking-wider group-hover:text-[#E4E6EB] transition-colors">
                PREVENTIVOS / PCI
              </p>
              <div className="text-2xl font-black text-[#E4E6EB] mt-0.5 font-mono">
                {kpis?.preventiveStats?.completed ?? 0} / {kpis?.preventiveStats?.total ?? 0}
              </div>
              <span className="text-[10px] text-[#4C9A6A] font-semibold block mt-0.5">
                {kpis?.preventiveStats?.complianceRate ?? 0}% cumplido
              </span>
            </div>
          </div>
          <ChevronRight size={20} className="text-[#55596B] group-hover:text-[#9B51E0] group-hover:translate-x-1 transition-all" />
        </div>
      </div>

            {/* FILA 3: Módulos Operacionales de Estado, Severidad y Departamentos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 xl:gap-5 flex-1 min-h-[340px] xl:min-h-[380px]">
        
        {/* PANEL 1: Distribución por Estado - Semicircular Gauge con KPI central + Chips interactivos */}
        <div className="bg-[#1E2126] border border-[#2A2D35] p-5 rounded-2xl shadow-xl flex flex-col justify-between h-full">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-sm font-bold tracking-wider text-[#E4E6EB] uppercase">
              Distribución por Estado
            </h2>
            <span className="text-[10px] font-mono text-[#8B8FA8] uppercase">
              Operativo
            </span>
          </div>

          {/* Círculo Completo 360° con Relieve 3D / Glow y Centro KPI en Isla Flotante */}
          <div className="relative flex-1 flex items-center justify-center min-h-[260px]">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <defs>
                  {/* Filtro de sombra/relieve 3D para darle volumen a los arcos */}
                  <filter id="pie-3d-shadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#000000" floodOpacity="0.6" />
                  </filter>
                  {/* Gradientes sutiles para efecto de bisel / volumen 3D */}
                  <linearGradient id="grad-activa" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FF6B5B" />
                    <stop offset="100%" stopColor="#C5392D" />
                  </linearGradient>
                  <linearGradient id="grad-pospuesta" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFC85C" />
                    <stop offset="100%" stopColor="#D49320" />
                  </linearGradient>
                  <linearGradient id="grad-pendiente" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#5EA5E8" />
                    <stop offset="100%" stopColor="#256EB3" />
                  </linearGradient>
                </defs>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  startAngle={90}
                  endAngle={-270}
                  innerRadius={72}
                  outerRadius={110}
                  paddingAngle={4}
                  cornerRadius={4}
                  dataKey="value"
                  isAnimationActive={true}
                  animationBegin={40}
                  animationDuration={850}
                  animationEasing="ease-out"
                  filter="url(#pie-3d-shadow)"
                  stroke="#1E2126"
                  strokeWidth={2}
                >
                  {statusData.map((entry) => {
                    const gradientId = 
                      entry.name === "activa" ? "url(#grad-activa)" :
                      entry.name === "pospuesta" ? "url(#grad-pospuesta)" :
                      entry.name === "pendiente_validacion" ? "url(#grad-pendiente)" :
                      STATUS_COLORS[entry.name] || "#8B8FA8";

                    return (
                      <Cell 
                        key={entry.name} 
                        fill={gradientId} 
                        className="cursor-pointer hover:opacity-85 transition-opacity"
                        onClick={() => navigate({
                          to: "/incidents",
                          search: () => ({ statuses: [entry.name as any] }),
                        })}
                      />
                    );
                  })}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, _name: unknown, props: unknown) => [
                    `${value} incidencias`,
                    (props as { payload?: { label?: string } })?.payload?.label || String(_name)
                  ]}
                  contentStyle={{ background: "#1E2126", border: "1px solid #2A2D35", borderRadius: 8, color: "#E4E6EB", fontSize: 12, boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* KPI Central Flotante en el interior del Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="w-32 h-32 rounded-full bg-[#14161A]/90 border border-[#2A2D35] shadow-[inset_0_3px_8px_rgba(0,0,0,0.7)] flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white font-mono tracking-tight leading-none">
                  {totalActiveStatusCount}
                </span>
                <span className="text-[10px] font-bold text-[#8B8FA8] tracking-wider uppercase mt-1.5">
                  100% Total
                </span>
              </div>
            </div>
          </div>

          {/* Chips Interactivos con filtro rápido */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 border-t border-[#2A2D35]/60">
            {statusData.map((item) => {
              const color = STATUS_COLORS[item.name] || "#8B8FA8";
              return (
                <button
                  key={item.name}
                  onClick={() => navigate({
                    to: "/incidents",
                    search: () => ({ statuses: [item.name as any] }),
                  })}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#14161A] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#3B82C4]/40 transition-all cursor-pointer group"
                  title={`Filtrar incidencias en estado: ${item.label}`}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs text-[#E4E6EB] group-hover:text-white font-medium">{item.label}</span>
                  <span className="text-xs font-bold font-mono ml-1" style={{ color }}>{item.value}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* PANEL 2: Incidencias por Severidad - Barras Horizontales con Paleta Semántica y Badges Inline */}
        <div className="bg-[#1E2126] border border-[#2A2D35] p-5 rounded-2xl shadow-xl flex flex-col justify-between h-full">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold tracking-wider text-[#E4E6EB] uppercase">
              Incidencias por Severidad
            </h2>
            <span className="text-[10px] font-mono text-[#8B8FA8] uppercase">
              Prioridad CIS
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-around py-1 space-y-3">
            {severityData.map((sev) => {
              const isCrit = sev.key === "critica";
              const percent = maxSeverityValue > 0 ? Math.round((sev.value / maxSeverityValue) * 100) : 0;
              return (
                <div
                  key={sev.key}
                  onClick={() => navigate({
                    to: "/incidents",
                    search: () => ({
                      statuses: ["activa", "pospuesta", "pendiente_validacion"],
                      severities: [sev.key as any],
                    }),
                  })}
                  className="group cursor-pointer p-2 rounded-xl hover:bg-[#14161A]/60 transition-all"
                  title={`Ver todas las incidencias de severidad ${sev.name}`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_0_8px] transition-transform group-hover:scale-110" 
                        style={{ 
                          backgroundColor: sev.color,
                          boxShadow: `inset 0 1px 1px rgba(255,255,255,0.6), 0 0 8px ${sev.color}90`
                        }} 
                      />
                      <span className={`font-semibold transition-colors ${isCrit ? "text-[#DC4C3E] font-bold" : "text-[#E4E6EB] group-hover:text-white"}`}>
                        {sev.name}
                      </span>
                      {isCrit && sev.value > 0 && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#DC4C3E]/20 text-[#DC4C3E] border border-[#DC4C3E]/40 animate-pulse uppercase">
                          Atención Inmediata
                        </span>
                      )}
                    </div>
                    <span 
                      className="px-2 py-0.5 rounded text-xs font-mono font-bold border transition-transform group-hover:scale-105"
                      style={{ 
                        backgroundColor: `${sev.color}15`, 
                        color: sev.color,
                        borderColor: `${sev.color}35`
                      }}
                    >
                      {sev.value}
                    </span>
                  </div>

                  {/* Barra horizontal con volumen y efecto 3D */}
                  <div className="relative w-full h-3.5 bg-[#101215] rounded-full overflow-hidden p-[2px] border border-[#2A2D35]/80 shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
                    <div
                      className={`relative h-full rounded-full transition-all duration-700 ${isCrit && sev.value > 0 ? "animate-pulse" : ""}`}
                      style={{
                        width: `${Math.max(percent, 5)}%`,
                        background: 
                          sev.key === "critica" ? "linear-gradient(180deg, #FF7B6B 0%, #E53928 45%, #9E1B0E 100%)" :
                          sev.key === "alta" ? "linear-gradient(180deg, #FFB852 0%, #F58220 45%, #B35100 100%)" :
                          sev.key === "media" ? "linear-gradient(180deg, #6AB5FF 0%, #3B82C4 45%, #1D548A 100%)" :
                          "linear-gradient(180deg, #68CF8F 0%, #4C9A6A 45%, #25663E 100%)",
                        boxShadow: `0 2px 6px -1px ${sev.color}80, inset 0 1px 1px rgba(255,255,255,0.45), inset 0 -1px 2px rgba(0,0,0,0.5)`
                      }}
                    >
                      {/* Brillo superior especular 3D */}
                      <div className="absolute inset-x-1 top-0 h-[40%] bg-gradient-to-b from-white/35 to-transparent rounded-t-full pointer-events-none" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 text-right border-t border-[#2A2D35]/60">
            <span className="text-[10px] text-[#8B8FA8] font-mono">
              Total ponderado: <strong className="text-white">{totalSeverityCount}</strong>
            </span>
          </div>
        </div>

        {/* PANEL 3: Incidencias por Departamento - Grid de Tarjetas KPI con Micro-barras Relativas */}
        <div className="bg-[#1E2126] border border-[#2A2D35] p-5 rounded-2xl shadow-xl flex flex-col justify-between h-full">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-bold tracking-wider text-[#E4E6EB] uppercase">
              Incidencias por Departamento
            </h2>
            <span className="text-[10px] font-mono text-[#8B8FA8] uppercase">
              Carga Operativa
            </span>
          </div>

          {/* Grid 2x2 de Tarjetas Departamentales */}
          <div className="grid grid-cols-2 gap-3 flex-1 py-1">
            {departmentData.map((dept) => {
              const sharePercent = totalDeptCount > 0 ? Math.round((dept.value / totalDeptCount) * 100) : 0;
              return (
                <div
                  key={dept.key}
                  onClick={() => navigate({
                    to: "/incidents",
                    search: () => ({
                      statuses: ["activa", "pospuesta", "pendiente_validacion"],
                      domain: dept.key,
                    } as any),
                  })}
                  className="bg-[#14161A] hover:bg-[#252830] border border-[#2A2D35] hover:border-[#3B82C4]/50 p-3.5 rounded-xl flex flex-col justify-between cursor-pointer transition-all group shadow-md"
                  title={`Filtrar incidencias asignadas a: ${dept.name}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#8B8FA8] group-hover:text-white truncate">
                      {dept.name}
                    </span>
                    <span 
                      className="w-2 h-2 rounded-full shrink-0" 
                      style={{ backgroundColor: dept.color }} 
                    />
                  </div>

                  <div className="my-1.5 flex items-baseline justify-between">
                    <span className="text-2xl font-black text-white font-mono">
                      {dept.value}
                    </span>
                    <span className="text-[10px] font-mono font-semibold" style={{ color: dept.color }}>
                      {sharePercent}%
                    </span>
                  </div>

                  {/* Micro barra relativa por departamento */}
                  <div className="w-full h-1.5 bg-[#1E2126] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(sharePercent, 3)}%`,
                        backgroundColor: dept.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 text-right border-t border-[#2A2D35]/60">
            <span className="text-[10px] text-[#8B8FA8] font-mono">
              Click en departamento para filtrar
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}