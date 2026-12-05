import { useState, useEffect, useRef } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
  X,
  TriangleAlert,
} from 'lucide-react';
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isAfter,
  isBefore,
  addMonths,
  subMonths,
  setHours,
  setMinutes,
  isToday,
} from 'date-fns';
import { es } from 'date-fns/locale';

interface DateTimePickerPopupProps {
  value: Date;
  onChange: (date: Date) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function DateTimePickerPopup({
  value,
  onChange,
  isOpen,
  onClose,
}: DateTimePickerPopupProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Fecha actual del sistema (límite superior estricto)
  const [now, setNow] = useState<Date>(new Date());
  // Límite inferior: 168 horas (7 días exactos)
  const minAllowedDate = subDays(now, 7);

  // Estado temporal mientras el usuario navega en el selector
  const [selectedDate, setSelectedDate] = useState<Date>(value || new Date());
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(value || new Date()));
  const [hours, setHoursState] = useState<number>((value || new Date()).getHours());
  const [minutes, setMinutesState] = useState<number>((value || new Date()).getMinutes());

  // Actualizar 'now' cada vez que se abre el popup
  useEffect(() => {
    if (isOpen) {
      const currentNow = new Date();
      setNow(currentNow);
      const initialVal = value ? new Date(value) : currentNow;
      setSelectedDate(initialVal);
      setCurrentMonth(startOfMonth(initialVal));
      setHoursState(initialVal.getHours());
      setMinutesState(initialVal.getMinutes());
    }
  }, [isOpen, value]);

  // Cerrar con Escape o clic fuera
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    function handleClickOutside(e: MouseEvent) {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Días del mes actual a mostrar
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Offset del primer día de la semana (Lunes = 0 en España)
  const startDayOfWeek = (monthStart.getDay() + 6) % 7;
  const emptyDaysPrefix = Array.from({ length: startDayOfWeek });

  const isDateDisabled = (day: Date) => {
    const endOfDay = new Date(day);
    endOfDay.setHours(23, 59, 59, 999);
    if (isBefore(endOfDay, minAllowedDate)) return true;

    const startOfDay = new Date(day);
    startOfDay.setHours(0, 0, 0, 0);
    if (isAfter(startOfDay, now)) return true;

    return false;
  };

  const handleSelectDay = (day: Date) => {
    if (isDateDisabled(day)) return;

    let updated = setHours(day, hours);
    updated = setMinutes(updated, minutes);

    if (isAfter(updated, now)) {
      updated = new Date(now);
      setHoursState(now.getHours());
      setMinutesState(now.getMinutes());
    }
    if (isBefore(updated, minAllowedDate)) {
      updated = new Date(minAllowedDate);
      setHoursState(minAllowedDate.getHours());
      setMinutesState(minAllowedDate.getMinutes());
    }

    setSelectedDate(updated);
  };

  const handleHourChange = (newHours: number) => {
    setHoursState(newHours);
    let updated = setHours(selectedDate, newHours);
    updated = setMinutes(updated, minutes);

    if (isAfter(updated, now)) {
      updated = new Date(now);
      setHoursState(now.getHours());
      setMinutesState(now.getMinutes());
    } else if (isBefore(updated, minAllowedDate)) {
      updated = new Date(minAllowedDate);
      setHoursState(minAllowedDate.getHours());
      setMinutesState(minAllowedDate.getMinutes());
    }
    setSelectedDate(updated);
  };

  const handleMinuteChange = (newMinutes: number) => {
    setMinutesState(newMinutes);
    let updated = setHours(selectedDate, hours);
    updated = setMinutes(updated, newMinutes);

    if (isAfter(updated, now)) {
      updated = new Date(now);
      setHoursState(now.getHours());
      setMinutesState(now.getMinutes());
    } else if (isBefore(updated, minAllowedDate)) {
      updated = new Date(minAllowedDate);
      setHoursState(minAllowedDate.getHours());
      setMinutesState(minAllowedDate.getMinutes());
    }
    setSelectedDate(updated);
  };

  const handleResetNow = () => {
    const currentNow = new Date();
    setSelectedDate(currentNow);
    setCurrentMonth(startOfMonth(currentNow));
    setHoursState(currentNow.getHours());
    setMinutesState(currentNow.getMinutes());
  };

  const handleConfirm = () => {
    let finalDate = setHours(selectedDate, hours);
    finalDate = setMinutes(finalDate, minutes);

    if (isAfter(finalDate, now)) {
      finalDate = new Date(now);
    }
    if (isBefore(finalDate, minAllowedDate)) {
      finalDate = new Date(minAllowedDate);
    }

    onChange(finalDate);
    onClose();
  };

  const isCurrentTimeValid = () => {
    let check = setHours(selectedDate, hours);
    check = setMinutes(check, minutes);
    return !isAfter(check, now) && !isBefore(check, minAllowedDate);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        className="w-full max-w-sm bg-[#181B20] border border-[#2A2D35] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Encabezado */}
        <div className="p-4 bg-[#1F232B] border-b border-[#2A2D35] flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-[#3B82C4]/20 rounded-lg text-[#3B82C4]">
              <CalendarIcon size={18} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#E4E6EB]">Fecha y Hora de Afectación</h3>
              <p className="text-[11px] text-[#8B8FA8]">Rango permitido: últimos 7 días hasta ahora</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Vista previa seleccionada */}
        <div className="bg-[#14161A] p-3 border-b border-[#2A2D35] flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider">Fecha Seleccionada</span>
            <span className="text-sm font-mono font-medium text-[#3B82C4]">
              {format(selectedDate, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-[#8B8FA8] tracking-wider">Hora</span>
            <span className="text-sm font-mono font-bold text-[#E4E6EB] block">
              {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Calendario */}
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              disabled={isBefore(endOfMonth(subMonths(currentMonth, 1)), minAllowedDate)}
              className="p-1 text-[#8B8FA8] hover:text-[#E4E6EB] disabled:opacity-30 disabled:hover:text-[#8B8FA8] rounded hover:bg-[#252830]"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-xs font-semibold capitalize text-[#E4E6EB]">
              {format(currentMonth, 'MMMM yyyy', { locale: es })}
            </span>
            <button
              type="button"
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              disabled={isAfter(startOfMonth(addMonths(currentMonth, 1)), now)}
              className="p-1 text-[#8B8FA8] hover:text-[#E4E6EB] disabled:opacity-30 disabled:hover:text-[#8B8FA8] rounded hover:bg-[#252830]"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-[#55596B] uppercase">
            <span>L</span>
            <span>M</span>
            <span>X</span>
            <span>J</span>
            <span>V</span>
            <span>S</span>
            <span>D</span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {emptyDaysPrefix.map((_, i) => (
              <div key={`empty-${i}`} className="h-8" />
            ))}
            {daysInMonth.map((day) => {
              const disabled = isDateDisabled(day);
              const selected = isSameDay(day, selectedDate);
              const today = isToday(day);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectDay(day)}
                  className={`h-8 rounded-lg text-xs font-medium transition-all flex items-center justify-center relative
                    ${selected ? 'bg-[#3B82C4] text-white shadow-md font-bold' : ''}
                    ${!selected && !disabled ? 'text-[#E4E6EB] hover:bg-[#252830]' : ''}
                    ${disabled ? 'text-[#3E424D] cursor-not-allowed opacity-40 line-through' : ''}
                    ${today && !selected ? 'border border-[#3B82C4]/40 text-[#3B82C4]' : ''}
                  `}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#2A2D35] flex items-center justify-between bg-[#14161A] p-2.5 rounded-xl">
            <div className="flex items-center gap-2 text-xs text-[#8B8FA8]">
              <Clock size={15} className="text-[#3B82C4]" />
              <span>Hora de afectación:</span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-sm">
              <select
                value={hours}
                onChange={(e) => handleHourChange(Number(e.target.value))}
                className="bg-[#1E2126] border border-[#2A2D35] text-[#E4E6EB] rounded px-2 py-1 focus:outline-none focus:border-[#3B82C4] cursor-pointer"
              >
                {Array.from({ length: 24 }).map((_, h) => (
                  <option key={h} value={h}>
                    {String(h).padStart(2, '0')}
                  </option>
                ))}
              </select>
              <span className="text-[#8B8FA8] font-bold">:</span>
              <select
                value={minutes}
                onChange={(e) => handleMinuteChange(Number(e.target.value))}
                className="bg-[#1E2126] border border-[#2A2D35] text-[#E4E6EB] rounded px-2 py-1 focus:outline-none focus:border-[#3B82C4] cursor-pointer"
              >
                {Array.from({ length: 60 }).map((_, m) => (
                  <option key={m} value={m}>
                    {String(m).padStart(2, '0')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!isCurrentTimeValid() && (
            <div className="p-2 bg-[#DC4C3E]/10 border border-[#DC4C3E]/30 rounded-lg text-[11px] text-[#DC4C3E] flex items-center gap-1.5">
              <TriangleAlert size={14} className="shrink-0" />
              <span>La hora elegida debe estar entre hace 168h y la hora actual.</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#1F232B] border-t border-[#2A2D35] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetNow}
            className="px-3 py-1.5 bg-[#252830] hover:bg-[#2E323D] text-[#8B8FA8] hover:text-[#E4E6EB] rounded-lg text-xs flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw size={13} /> Ahora
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-transparent hover:bg-[#252830] text-[#8B8FA8] rounded-lg text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="px-4 py-1.5 bg-[#3B82C4] hover:bg-[#2F6DA6] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Check size={14} /> Aplicar Fecha
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
