import { useState, useEffect } from 'react';
import { Clock, OctagonAlert, TriangleAlert, } from 'lucide-react';
import type { Incident } from '../types';

interface SlaLiveTrackerProps {
  incidents: Incident[];
  onSelectIncident?: (incident: Incident) => void;
}

export function SlaLiveTracker({ incidents, onSelectIncident }: SlaLiveTrackerProps) {
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeWithSla = incidents
    .filter((i) => (i.status === 'activa' || i.status === 'pospuesta') && i.slaDeadline)
    .map((i) => {
      const deadlineTime = new Date(i.slaDeadline!).getTime();
      const affectedTime = new Date(i.affectedAt).getTime();
      const totalDuration = Math.max(1, deadlineTime - affectedTime);
      const remainingMs = deadlineTime - now;
      const isBreached = remainingMs <= 0;
      const percentRemaining = isBreached ? 0 : Math.max(0, Math.min(100, (remainingMs / totalDuration) * 100));

      const totalSeconds = Math.abs(Math.floor(remainingMs / 1000));
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

      return {
        ...i,
        remainingMs,
        isBreached,
        percentRemaining,
        formattedTime,
      };
    })
    .sort((a, b) => a.remainingMs - b.remainingMs);

  const breachedCount = activeWithSla.filter((i) => i.isBreached).length;
  const criticalUrgentCount = activeWithSla.filter((i) => !i.isBreached && i.remainingMs < 2 * 3600 * 1000).length;

  if (activeWithSla.length === 0) return null;

  return (
    <div className="bg-[#1E2126] border border-[#2A2D35] rounded-2xl p-4 shadow-xl mb-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 border-b border-[#2A2D35] pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#DC4C3E]/20 text-[#DC4C3E] border border-[#DC4C3E]/30">
            <Clock size={16} className="animate-spin-slow" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E4E6EB] flex items-center gap-2">
              Monitor de Tiempos de Respuesta y Severidad
              <span className="w-2 h-2 rounded-full bg-[#4C9A6A] animate-pulse" />
            </h3>
            <p className="text-[10px] text-[#8B8FA8]">Cuenta atrás en tiempo real según severidad (8h Crítica / 48h Alta / 7d Normal)</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {breachedCount > 0 && (
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase bg-[#DC4C3E]/20 text-[#DC4C3E] border border-[#DC4C3E]/40 flex items-center gap-1.5 animate-pulse">
              <OctagonAlert size={12} /> {breachedCount} Tiempo Excedido
            </span>
          )}
          {criticalUrgentCount > 0 && (
            <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase bg-[#E5A83B]/20 text-[#E5A83B] border border-[#E5A83B]/40 flex items-center gap-1.5">
              <TriangleAlert size={12} /> {criticalUrgentCount} Urgentes (&lt;2h)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {activeWithSla.slice(0, 6).map((inc) => {
          const isCrit = inc.severity === 'critica';
          const isHigh = inc.severity === 'alta';
          const progressColor = inc.isBreached ? '#DC4C3E' : inc.remainingMs < 2 * 3600 * 1000 ? '#DC4C3E' : isCrit ? '#DC4C3E' : isHigh ? '#E5A83B' : '#3B82C4';

          return (
            <div
              key={inc.id}
              onClick={() => onSelectIncident?.(inc)}
              className={`p-3 bg-[#14161A] hover:bg-[#252830] border rounded-xl cursor-pointer transition-all ${
                inc.isBreached ? 'border-[#DC4C3E]/60 shadow-lg shadow-[#DC4C3E]/10' : 'border-[#2A2D35] hover:border-[#3B82C4]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="truncate">
                  <span className="font-mono text-[11px] font-bold text-[#3B82C4] block">{inc.code}</span>
                  <span className="text-xs font-semibold text-[#E4E6EB] block truncate">{inc.building?.name}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase shrink-0 ${
                  inc.isBreached ? 'bg-[#DC4C3E] text-white' : isCrit ? 'bg-[#DC4C3E]/20 text-[#DC4C3E] border border-[#DC4C3E]/30' : 'bg-[#E5A83B]/20 text-[#E5A83B] border border-[#E5A83B]/30'
                }`}>
                  {inc.severity}
                </span>
              </div>

              <p className="text-[11px] text-[#8B8FA8] truncate mb-2">{inc.symptomText}</p>

              {/* Barra de Progreso */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono">
                  <span className={inc.isBreached ? 'text-[#DC4C3E] font-bold' : 'text-[#8B8FA8]'}>
                    {inc.isBreached ? 'EXCEDIDO POR' : 'RESTANTE:'}
                  </span>
                  <span className="font-bold" style={{ color: progressColor }}>
                    {inc.isBreached ? `+${inc.formattedTime}` : inc.formattedTime}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-[#1E2126] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: inc.isBreached ? '100%' : `${inc.percentRemaining}%`,
                      backgroundColor: progressColor,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


