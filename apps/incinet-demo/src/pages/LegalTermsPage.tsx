import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Shield, ShieldCheck, LogOut, Lock, FileText } from 'lucide-react';
import { useAuthStore } from '../store/auth.store';
import { Button } from '../components/ui/Button';
import bannerImg from '../assets/demo-banner.webp';

export function LegalTermsPage() {
  const navigate = useNavigate();
  const { user, acceptLegalTerms, logout } = useAuthStore();
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    if (!accepted) return;
    acceptLegalTerms();
    navigate({ to: '/control-room' });
  };

  const handleReject = () => {
    logout();
    navigate({ to: '/login' });
  };

  return (
    <div className="relative min-h-screen w-full text-[#E4E6EB] flex items-center justify-center p-4 sm:p-6 font-sans overflow-hidden">
      {/* Fondo de pantalla completa igual que en Login */}
      <img
        src={bannerImg}
        alt="InciNet Centro Integral de Seguridad"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      {/* Overlay oscuro para garantizar legibilidad */}
      <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px] pointer-events-none" />

      {/* Modal central con efecto glassmorphism */}
      <div className="relative z-10 bg-[#1E2126]/85 backdrop-blur-md border border-[#2A2D35] rounded-3xl p-6 sm:p-8 max-w-3xl w-full shadow-2xl flex flex-col space-y-6">
        {/* Header con Escudo CIS InciNet */}
        <div className="flex items-center gap-4 border-b border-[#2A2D35] pb-5">
          <div className="p-3 bg-[#3B82C4]/20 border border-[#3B82C4]/40 rounded-2xl shrink-0">
            <Shield size={28} className="text-[#3B82C4]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black tracking-wider text-[#E4E6EB] uppercase">
                AVISO LEGAL Y COMPROMISO DE CONFIDENCIALIDAD
              </h1>
            </div>
            <p className="text-[10px] text-[#8B8FA8] tracking-widest font-mono uppercase mt-0.5">
              CENTRO INTEGRAL DE SEGURIDAD (CIS) ─ INCINET
            </p>
          </div>
        </div>

        {/* Banner Informativo de Acceso Restringido */}
        <div className="bg-[#3B82C4]/10 border border-[#3B82C4]/30 rounded-2xl p-4 flex items-start gap-3">
          <Lock size={18} className="text-[#3B82C4] shrink-0 mt-0.5" />
          <div className="text-xs text-[#E4E6EB]">
            <span className="font-bold text-[#3B82C4]">Sesión autenticada: </span>
            <span>{user?.name || 'Usuario'} ({user?.role?.toUpperCase()}) ─ </span>
            <span className="text-[#8B8FA8]">El acceso a esta plataforma está estrictamente restringido a personal autorizado. Toda la actividad queda monitorizada y auditada.</span>
          </div>
        </div>

        {/* Contenedor Scrollable de Cláusulas Legales */}
        <div className="bg-[#14161A] border border-[#2A2D35] rounded-2xl p-5 max-h-72 overflow-y-auto space-y-4 text-xs text-[#8B8FA8] leading-relaxed">
          <div className="flex items-center gap-2 text-[#E4E6EB] font-bold text-xs">
            <FileText size={14} className="text-[#3B82C4]" />
            <span>CONDICIONES DE ACCESO, USO Y PROTECCIÓN DE DATOS (LOPD-GDD / RGPD)</span>
          </div>

          <div>
            <h2 className="font-bold text-[#E4E6EB] text-xs mb-1">1. Titularidad y Propiedad Exclusiva de la Información</h2>
            <p>
              Todos los datos, planos arquitectónicos, esquemas técnicos de PCI, inventarios de activos patrimoniales, registros de incidencias, órdenes de trabajo y métricas operativas alojados en el sistema <strong>InciNet (Sistema de Gestión de Incidencias en Red)</strong> son propiedad exclusiva, reservada y confidencial de <strong>ZeroCode DevOps</strong>. Queda expresamente prohibida su copia, reproducción, difusión, alteración o almacenamiento fuera de los procedimientos autorizados por el CIS.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-[#E4E6EB] text-xs mb-1">2. Protección de Datos de Carácter Personal (LOPD-GDD 3/2018 y RGPD UE 2016/679)</h2>
            <p>
              El usuario se compromete formalmente a observar el más estricto secreto profesional respecto a cualquier dato de carácter personal de empleados, inquilinos, clientes, proveedores o personal de seguridad al que pudiera tener acceso. Queda terminantemente prohibida la extracción masiva no autorizada, captura de pantalla, fotografía de monitores o cesión de datos a terceros sin consentimiento expreso y formal de la Dirección de Seguridad de ZeroCode DevOps.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-[#E4E6EB] text-xs mb-1">3. Notificación de Monitorización y Registro de Accesos (Art. 20 bis ET y LOPDGDD)</h2>
            <p>
              En estricto cumplimiento del <strong>artículo 20 bis del Estatuto de los Trabajadores</strong> y la <strong>Ley Orgánica 3/2018 (LOPDGDD)</strong> relativa al derecho a la intimidad frente al uso de dispositivos digitales en el ámbito laboral, se notifica expresamente a empleados, operadores y colaboradores externos que <strong>todos los accesos a fichas de incidencias, consultas de datos e interacciones con el sistema son objeto de registro y monitorización automatizada continua (sistema de auditoría <code>access_log</code>)</strong>. Dicho registro almacena de manera inmutable: identificador de usuario, rol, fecha/hora exacta con sello temporal, dirección IP, dispositivo/agente y recurso accedido. La información tiene como única finalidad la seguridad perimetral de la información, el control de la calidad operativa y la prevención o detección de accesos no autorizados a activos críticos.
            </p>
          </div>

          <div>
            <h2 className="font-bold text-[#E4E6EB] text-xs mb-1">4. Deber de Custodia de Credenciales y Responsabilidad</h2>
            <p>
              Las credenciales de acceso son personales e intransferibles. El usuario es legalmente responsable de cualquier acción efectuada bajo su cuenta de usuario. El incumplimiento de estas normas dará lugar a la revocación inmediata del acceso y a la adopción de las medidas disciplinarias, civiles y penales que correspondan conforme a la legislación española vigente.
            </p>
          </div>
        </div>

        {/* Checkbox de Aceptación Vinculante */}
        <div className="bg-[#1E2126] border border-[#2A2D35] rounded-2xl p-4">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              id="accept-legal-checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-[#2A2D35] text-[#3B82C4] focus:ring-[#3B82C4] cursor-pointer"
            />
            <span className="text-xs text-[#E4E6EB] leading-tight">
              He sido expresamente notificado y consiento la monitorización técnica de accesos (<code>access_log</code>) conforme al <strong>art. 20 bis del Estatuto de los Trabajadores</strong> y la LOPDGDD, y <strong>acepto íntegramente</strong> el compromiso de confidencialidad y las políticas de seguridad de la información.
            </span>
          </label>
        </div>

        {/* Botones de Acción */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 pt-2">
          <Button
            variant="secondary"
            onClick={handleReject}
            className="w-full sm:w-auto flex items-center justify-center gap-2 text-xs"
          >
            <LogOut size={15} />
            Rechazar y Salir
          </Button>

          <Button
            variant="primary"
            onClick={handleAccept}
            disabled={!accepted}
            className="w-full sm:w-auto flex items-center justify-center gap-2 text-xs font-bold"
          >
            <ShieldCheck size={16} />
            Aceptar y Acceder al Sistema
          </Button>
        </div>
      </div>
    </div>
  );
}
