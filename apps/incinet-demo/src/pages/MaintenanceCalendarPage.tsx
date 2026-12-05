import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  } from 'lucide-react';
import { incidentsApi } from '../api/incidents';
import { IncidentDetailDrawer } from '../components/IncidentDetailDrawer';
import type { Incident } from '../types';

export function MaintenanceCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'preventivo' | 'correctivo'>('preventivo');

  const { data: response } = useQuery({
    queryKey: ['incidents-calendar'],
    queryFn: () => incidentsApi.list({ limit: 100 }),
    refetchInterval: 30000,
  });

  const allIncidents = response?.data || [];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const adjustedFirstDay = firstDayIndex === 0 ? 6 : firstDayIndex - 1; // Mon is 0

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const filteredIncidents = allIncidents.filter((inc) => {
    if (filterType === 'all') return true;
    return inc.maintenanceType === filterType;
  });

  // Group incidents by day of the current month
  const incidentsByDay: Record<number, Incident[]> = {};
  for (const inc of filteredIncidents) {
    const incDate = new Date(inc.affectedAt);
    if (incDate.getFullYear() === year && incDate.getMonth() === month) {
      const day = incDate.getDate();
      if (!incidentsByDay[day]) incidentsByDay[day] = [];
      incidentsByDay[day].push(inc);
    }
  }

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A]">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#E4E6EB]">Calendario de Mantenimiento & PCI</h1>
          <p className="text-xs text-[#8B8FA8] mt-0.5">
            Planificación de revisiones periódicas, normativas PCI y actuaciones técnicas
          </p>
        </div>

        {/* Controles de Mes y Filtros */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#1E2126] border border-[#2A2D35] p-1 rounded-xl">
            <button
              onClick={() => setFilterType('preventivo')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'preventivo' ? 'bg-[#3B82C4] text-white shadow-sm' : 'text-[#8B8FA8] hover:text-[#E4E6EB]'
              }`}
            >
              Preventivo / PCI
            </button>
            <button
              onClick={() => setFilterType('correctivo')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'correctivo' ? 'bg-[#3B82C4] text-white shadow-sm' : 'text-[#8B8FA8] hover:text-[#E4E6EB]'
              }`}
            >
              Averías Correctivas
            </button>
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterType === 'all' ? 'bg-[#3B82C4] text-white shadow-sm' : 'text-[#8B8FA8] hover:text-[#E4E6EB]'
              }`}
            >
              Todos
            </button>
          </div>

          <div className="flex items-center gap-2 bg-[#1E2126] border border-[#2A2D35] px-3 py-1.5 rounded-xl">
            <button onClick={prevMonth} className="p-1 hover:bg-[#252830] text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg">
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-bold text-[#E4E6EB] min-w-[120px] text-center">
              {monthNames[month]} {year}
            </span>
            <button onClick={nextMonth} className="p-1 hover:bg-[#252830] text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Grid del Calendario */}
      <div className="flex-1 bg-[#1E2126] border border-[#2A2D35] rounded-2xl p-4 shadow-xl flex flex-col min-h-0 overflow-hidden">
        {/* Días de la Semana */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#8B8FA8]">
          {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        {/* Celdas de Días */}
        <div className="grid grid-cols-7 gap-2 flex-1 overflow-y-auto">
          {/* Celdas Vacías iniciales */}
          {Array.from({ length: adjustedFirstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="bg-[#14161A]/30 border border-[#2A2D35]/30 rounded-xl p-2 min-h-[90px] opacity-30" />
          ))}

          {/* Días del Mes */}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dayIncidents = incidentsByDay[day] || [];
            const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

            return (
              <div
                key={`day-${day}`}
                className={`bg-[#14161A] border rounded-xl p-2 min-h-[90px] flex flex-col transition-colors ${
                  isToday ? 'border-[#3B82C4] shadow-md shadow-[#3B82C4]/10' : 'border-[#2A2D35] hover:border-[#3B82C4]/60'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-mono font-bold ${isToday ? 'px-1.5 py-0.5 bg-[#3B82C4] text-white rounded-md' : 'text-[#8B8FA8]'}`}>
                    {day}
                  </span>
                  {dayIncidents.length > 0 && (
                    <span className="text-[9px] font-mono px-1.5 py-0.2 bg-[#3B82C4]/20 text-[#3B82C4] rounded-full font-bold">
                      {dayIncidents.length}
                    </span>
                  )}
                </div>

                {/* Eventos del Día */}
                <div className="space-y-1 overflow-y-auto flex-1 max-h-[80px] pr-0.5">
                  {dayIncidents.map((inc) => (
                    <div
                      key={inc.id}
                      onClick={() => setSelectedIncident(inc)}
                      className={`px-1.5 py-1 rounded text-[10px] truncate cursor-pointer transition-all ${
                        inc.maintenanceType === 'preventivo'
                          ? 'bg-[#3B82C4]/20 hover:bg-[#3B82C4]/30 text-[#3B82C4] border border-[#3B82C4]/30'
                          : 'bg-[#DC4C3E]/20 hover:bg-[#DC4C3E]/30 text-[#DC4C3E] border border-[#DC4C3E]/30'
                      }`}
                      title={`${inc.building?.name} - ${inc.symptomText}`}
                    >
                      <span className="font-bold">{inc.building?.name?.split(' ')[0]}:</span> {inc.element || inc.symptomText}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <IncidentDetailDrawer incidentId={selectedIncident?.id ?? null} onClose={() => setSelectedIncident(null)} />
    </div>
  );
}


