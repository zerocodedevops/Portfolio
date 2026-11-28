import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageSquare,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Stylist } from "../data/stylists";
import { STYLISTS } from "../data/stylists";
import { SERVICE_CATALOG, type ServiceCategory } from "../data/services";

interface BookingModalProps {
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

type BookingStep = 1 | 2 | 3 | 4;

export function BookingModal({ onClose, returnFocusRef }: Readonly<BookingModalProps>) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const [step, setStep] = useState<BookingStep>(1);

  onCloseRef.current = onClose;

  // Data State
  const [catalog] = useState<ServiceCategory[]>(SERVICE_CATALOG);
  const [stylistsList] = useState<Stylist[]>(STYLISTS);
  const [simulationComplete, setSimulationComplete] = useState(false);

  // Selection State
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [specialRequests, setSpecialRequests] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousFocus = returnFocusRef?.current ?? (document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null);
    const getFocusable = () => Array.from(dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ));
    (closeButtonRef.current ?? getFocusable()[0])?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (previousFocus?.isConnected) previousFocus.focus();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener("keydown", onKeyDown);
    return () => {
      dialog.removeEventListener("keydown", onKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [returnFocusRef]);

  // UI State
  const [openCategory, setOpenCategory] = useState<string | null>("color");

  // Mock Date Generation (Next 7 days)
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });

  const timeSlots = [
    "10:00",
    "10:30",
    "11:00",
    "11:30",
    "12:00",
    "12:30",
    "15:00",
    "15:30",
    "16:00",
    "16:30",
    "17:00",
    "17:30",
    "18:00",
    "18:30",
  ];

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const toggleCategory = (categoryId: string) => {
    setOpenCategory((prev) => (prev === categoryId ? null : categoryId));
  };

  const handleNext = () => {
    if (step < 4) setStep((prev) => (prev + 1) as BookingStep);
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => (prev - 1) as BookingStep);
  };

  const handlePaymentSuccess = () => {
    if (!selectedDate || !selectedTime) return;

    setSimulationComplete(true);
  };

  const calculateTotal = () => {
    let total = 0;
    catalog.forEach((cat) => {
      cat.services.forEach((s) => {
        if (selectedServices.includes(s.id)) {
          total += s.price || 20; // Default fallback price
        }
      });
    });
    return total;
  };

  const isNextDisabled = () => {
    if (step === 1) return selectedServices.length === 0;
    if (step === 2) return false;
    if (step === 3) return !selectedDate || !selectedTime;
    return false;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        tabIndex={-1}
        initial={{ y: 20, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 20, opacity: 0, scale: 0.95 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="bg-[#121212] w-full max-w-2xl max-h-[90vh] flex flex-col rounded-sm border border-[#BF953F]/30 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Progress */}
        <div className="p-6 border-b border-white/10 bg-[#BF953F]/5">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 id="booking-modal-title" className="font-heading text-2xl text-[#FCF6BA]">
                Reserva tu Cita
              </h2>
              <p className="text-neutral-400 text-xs mt-1">
                {step === 1 && "Paso 1: Selecciona tus servicios"}
                {step === 2 && "Paso 2: Elige a tu estilista"}
                {step === 3 && "Paso 3: Fecha y Hora"}
                {step === 4 && "Paso 4: Confirmar simulación"}
              </p>
            </div>
            <button
              type="button"
              ref={closeButtonRef}
              aria-label="Cerrar reserva"
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-neutral-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden flex">
            <motion.div
              className="h-full bg-[#BF953F]"
              initial={{ width: "25%" }}
              animate={{ width: `${step * 25}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar relative">
          <AnimatePresence mode="wait">
            {/* STEP 1: SERVICES */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* GUEST INFO (If not logged in - we can't check auth easily here without context, so let's just ask always or make it optional?) 
                                    Better approach: Ask for contact details if we don't have them. 
                                    For now, let's add a "Tus Datos" section at the top.
                                */}
                <div className="bg-white/[0.03] border border-white/5 p-4 rounded-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <User className="text-[#BF953F] mt-1" size={18} />
                    <div>
                      <h3 className="text-[#FCF6BA] font-bold text-sm uppercase tracking-wider">
                        Datos de ejemplo · no guardados
                      </h3>
                      <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
                        Usa datos ficticios. Este recorrido no crea una cita real ni almacena información.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className="sr-only" htmlFor="demo-guest-name">Nombre de ejemplo</label>
                    <input
                      id="demo-guest-name"
                      type="text"
                      placeholder="Tu Nombre"
                      autoComplete="off"
                      className="bg-black/30 border border-white/10 rounded-sm p-3 text-sm text-neutral-300 focus:outline-none focus:border-[#BF953F]/50 transition-colors"
                      // We need to add state for this. I'll use specialRequests for now or add new state?
                      // The user explicitly complained about "ni el nombre del cliente".
                      // I will add local state in the previous step (Replace entire file to safely add state) or use a hack.
                      // Let's add the input but bind it to `customer_notes` for now if we can't add state easily?
                      // No, I should do this properly. I will add the state variables in a separate edit or just assume I can edit the whole component?
                      // I am editing a chunk. I'll rely on a second edit to add the state variables definition.
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                    <label className="sr-only" htmlFor="demo-guest-email">Correo electrónico de ejemplo</label>
                    <input
                      id="demo-guest-email"
                      type="email"
                      placeholder="Tu Email"
                      autoComplete="off"
                      className="bg-black/30 border border-white/10 rounded-sm p-3 text-sm text-neutral-300 focus:outline-none focus:border-[#BF953F]/50 transition-colors"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                  </div>
                </div>

                {/* Special Requests */}
                <div className="bg-white/[0.03] border border-white/5 p-4 rounded-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <MessageSquare className="text-[#BF953F] mt-1" size={18} />
                    <div>
                      <h3 className="text-[#FCF6BA] font-bold text-sm uppercase tracking-wider">
                        Solicitudes Especiales
                      </h3>
                      <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
                        ¿Alguna duda o petición específica?
                      </p>
                    </div>
                  </div>
                  <label className="sr-only" htmlFor="demo-special-request">Consulta de ejemplo</label>
                  <textarea
                    id="demo-special-request"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Escribe aquí..."
                    autoComplete="off"
                    className="w-full bg-black/30 border border-white/10 rounded-sm p-3 text-sm text-neutral-300 focus:outline-none focus:border-[#BF953F]/50 transition-colors min-h-[60px] resize-none"
                  />
                </div>

                {/* Services Accordion */}
                <div className="space-y-4">
                  {catalog.map((category) => (
                    <div
                      key={category.id}
                      className="border border-white/5 rounded-sm overflow-hidden bg-white/[0.02]"
                    >
                      <button
                        onClick={() => toggleCategory(category.id)}
                        className={`w-full flex items-center justify-between p-4 text-left transition-colors ${openCategory === category.id ? "bg-white/5" : "hover:bg-white/[0.04]"}`}
                      >
                        <span className="font-bold text-[#BF953F] tracking-wider text-sm">
                          {category.title}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-neutral-400 transition-transform duration-300 ${openCategory === category.id ? "rotate-180" : ""}`}
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {openCategory === category.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="p-2 space-y-2">
                              {category.services.map((service) => (
                                <button
                                  key={service.id}
                                  className={`w-full flex items-start justify-between p-3 rounded-sm border transition-all cursor-pointer group text-left ${selectedServices.includes(service.id) ? "bg-[#BF953F]/10 border-[#BF953F]/30" : "bg-transparent border-transparent hover:bg-white/[0.02]"}`}
                                  onClick={() => toggleService(service.id)}
                                >
                                  <div className="flex-1 pr-4">
                                    <div className="flex items-center gap-2 mb-1">
                                      <h4
                                        className={`font-medium text-sm ${selectedServices.includes(service.id) ? "text-[#FCF6BA]" : "text-neutral-300"}`}
                                      >
                                        {service.title}
                                      </h4>
                                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-neutral-500 border border-white/5 whitespace-nowrap">
                                        {service.duration}
                                      </span>
                                    </div>
                                    {service.description && (
                                      <p className="text-xs text-neutral-500 leading-relaxed group-hover:text-neutral-400 transition-colors">
                                        {service.description}
                                      </p>
                                    )}
                                  </div>
                                  <div className="text-right">
                                    <span className="text-[#BF953F] font-bold text-sm block">
                                      {service.price}€
                                    </span>
                                    <div
                                      className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all mt-2 ml-auto ${selectedServices.includes(service.id) ? "bg-[#BF953F] border-[#BF953F]" : "border-white/20 group-hover:border-white/40"}`}
                                    >
                                      {selectedServices.includes(
                                        service.id,
                                      ) && (
                                        <Check
                                          size={12}
                                          className="text-black stroke-[3]"
                                        />
                                      )}
                                    </div>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 2: STYLIST */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <button
                  className={`p-4 rounded-sm border transition-all text-left flex items-center gap-4 ${selectedStylist === null ? "bg-[#BF953F]/20 border-[#BF953F]" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
                  onClick={() => setSelectedStylist(null)}
                >
                  <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center border border-white/10">
                    <User size={20} className="text-neutral-400" />
                  </div>
                  <div>
                    <h4 className="text-[#FCF6BA] font-bold">
                      Cualquiera disponible
                    </h4>
                    <p className="text-xs text-neutral-400">
                      El primero que esté libre
                    </p>
                  </div>
                  {selectedStylist === null && (
                    <Check className="ml-auto text-[#BF953F]" />
                  )}
                </button>

                {stylistsList.map((stylist) => (
                  <button
                    key={stylist.id}
                    className={`p-4 rounded-sm border transition-all text-left flex items-center gap-4 ${selectedStylist?.id === stylist.id ? "bg-[#BF953F]/20 border-[#BF953F]" : "bg-white/5 border-white/10 hover:bg-white/10"}`}
                    onClick={() => setSelectedStylist(stylist)}
                  >
                    <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center border border-white/10 overflow-hidden">
                      {stylist.image ? (
                        <img
                          src={stylist.image}
                          alt={stylist.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-bold text-[#BF953F]">
                          {stylist.name[0]}
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-[#FCF6BA] font-bold">
                        {stylist.name}
                      </h4>
                      <p className="text-xs text-neutral-400">{stylist.role}</p>
                    </div>
                    {selectedStylist?.id === stylist.id && (
                      <Check className="ml-auto text-[#BF953F]" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}

            {/* STEP 3: DATE & TIME */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Date Scroller */}
                <div>
                  <h3 className="text-[#FCF6BA] font-heading mb-4 flex items-center gap-2">
                    <Calendar size={18} className="text-[#BF953F]" /> Selecciona
                    el Día
                  </h3>
                  <div className="flex gap-3 overflow-x-auto pb-4 custom-scrollbar">
                    {dates.map((date) => {
                      const isSelected =
                        selectedDate?.toDateString() === date.toDateString();
                      return (
                        <button
                          key={date.toISOString()}
                          onClick={() => setSelectedDate(date)}
                          className={`min-w-[80px] p-3 rounded-sm border flex flex-col items-center justify-center transition-all ${isSelected ? "bg-[#BF953F] border-[#BF953F] text-black" : "bg-white/5 border-white/10 text-neutral-400 hover:bg-white/10"}`}
                        >
                          <span className="text-xs uppercase font-bold tracking-wider">
                            {date.toLocaleDateString("es-ES", {
                              weekday: "short",
                            })}
                          </span>
                          <span className="text-xl font-bold mt-1">
                            {date.getDate()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots */}
                {selectedDate && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <h3 className="text-[#FCF6BA] font-heading mb-4 flex items-center gap-2">
                      <Clock size={18} className="text-[#BF953F]" /> Selecciona
                      la Hora
                    </h3>
                    <div className="grid grid-cols-4 gap-3">
                      {timeSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`py-2 px-1 rounded-sm border text-sm font-medium transition-all ${selectedTime === time ? "bg-[#BF953F]/20 border-[#BF953F] text-[#FCF6BA]" : "bg-white/5 border-white/10 text-neutral-400 hover:bg-white/10"}`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* STEP 4: DEMO CONFIRMATION — no payment details or network calls */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {simulationComplete ? (
                  <div className="space-y-5 rounded-sm border border-emerald-500/30 bg-emerald-500/5 p-8 text-center">
                    <Check className="mx-auto text-emerald-400" size={38} />
                    <h3 className="font-heading text-xl text-[#FCF6BA]">Simulación de reserva finalizada</h3>
                    <p className="text-sm leading-relaxed text-neutral-300">El recorrido ha terminado correctamente. No se ha creado una cita real ni se han guardado datos.</p>
                    <button type="button" onClick={onClose} className="w-full bg-[#BF953F] px-5 py-3 text-sm font-bold uppercase tracking-widest text-black hover:bg-[#d4a84d]">Cerrar</button>
                  </div>
                ) : (
                  <div className="space-y-5 rounded-sm border border-[#BF953F]/30 bg-[#BF953F]/5 p-6 text-center">
                    <Check className="mx-auto text-[#BF953F]" size={34} />
                    <h3 className="font-heading text-xl text-[#FCF6BA]">Revisa tu cita de demostración</h3>
                    <p className="text-sm leading-relaxed text-neutral-400">Servicio: {selectedServices.map((id) => catalog.flatMap((category) => category.services).find((service) => service.id === id)?.title).filter(Boolean).join(", ")}</p>
                    <p className="text-sm text-neutral-400">{selectedDate?.toLocaleDateString("es-ES")} · {selectedTime} · {calculateTotal()} €</p>
                    <p className="text-xs text-neutral-500">No introduzcas datos reales. La simulación no guarda información ni crea una reserva.</p>
                    <button type="button" onClick={handlePaymentSuccess} className="w-full bg-[#BF953F] px-5 py-3 text-sm font-bold uppercase tracking-widest text-black hover:bg-[#d4a84d]">Finalizar simulación</button>
                    <button type="button" onClick={() => setStep(3)} className="text-sm text-neutral-400 underline">Volver a fecha y hora</button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        {step < 4 && (
          <div className="p-6 border-t border-white/10 bg-[#121212] relative z-10 flex justify-between items-center">
            {step > 1 ? (
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors px-4 py-2 disabled:opacity-50"
              >
                <ChevronLeft size={18} /> Atrás
              </button>
            ) : (
              <div /> /* Spacer */
            )}

            <div className="flex items-center gap-4">
              <span className="text-xs text-neutral-500 uppercase tracking-widest hidden sm:block">
                {(() => {
                  if (step === 1)
                    return `${selectedServices.length} servicios (${calculateTotal()}€)`;
                  if (step === 2) return selectedStylist?.name || "Cualquiera";
                  return `${selectedDate ? selectedDate.toLocaleDateString() : ""} ${selectedTime || ""}`;
                })()}
              </span>

              <button
                onClick={handleNext}
                disabled={isNextDisabled()}
                className="bg-[#BF953F] text-black px-6 py-3 rounded-sm font-bold uppercase tracking-widest text-xs hover:bg-[#d4a84d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {step === 3 ? "Revisar cita" : "Siguiente"}{" "}
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
