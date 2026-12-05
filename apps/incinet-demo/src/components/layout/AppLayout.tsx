import logo from '../../assets/demo-logo.png';
import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from '@tanstack/react-router';
import {
  Calendar,
  AlertCircle,
  LogOut,
  Users,
  Activity,
  MapPin,
  KeyRound,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuthStore } from '../../store/auth.store';
import { useThemeStore } from '../../store/theme.store';
import { ProfileModal } from '../ProfileModal';
import { ErrorBoundary } from '../ui/ErrorBoundary';

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    logout();
    navigate({ to: '/login' });
  };

  const navItems = [
    { label: 'Sala de Control', path: '/control-room', icon: Activity, roles: ['admin', 'operador', 'consulta'] },
    { label: 'Incidencias', path: '/incidents', icon: AlertCircle, roles: ['admin', 'operador', 'consulta', 'proveedor_externo'] },
    { label: 'Trabajos Programados', path: '/scheduled-maintenance', icon: Calendar, roles: ['admin', 'operador', 'consulta', 'proveedor_externo'] },
    { label: 'Mapa de Activos', path: '/map', icon: MapPin, roles: ['admin', 'operador', 'consulta'] },
    { label: 'Administración', path: '/admin', icon: Users, roles: ['admin'] },
  ];

  const filteredNavItems = navItems.filter((item) => !user || item.roles.includes(user.role));

  return (
    <div className="flex flex-col h-screen bg-[#14161A] text-[#E4E6EB] overflow-hidden font-sans">
      {/* Barra de Navegación Superior */}
      <header className="h-14 bg-[#1E2126] border-b border-[#2A2D35] flex items-center justify-between px-5 flex-shrink-0 z-30 shadow-md">
        {/* Marca y Navegación Principal */}
        <div className="flex items-center gap-6 overflow-hidden">
          {/* Logo CIS */}
          <div className="flex items-center flex-shrink-0 select-none pointer-events-none" title="InciNet">
            <img
              src={logo}
              alt="InciNet"
              className="h-10 w-auto object-contain"
            />
          </div>

          {/* Menú de Accesos Superior */}
          <nav className="flex items-center gap-1.5 overflow-x-auto py-1">
            {filteredNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path === '/control-room' && (location.pathname === '/' || location.pathname === ''));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#3B82C4] text-white shadow-sm font-semibold'
                      : 'text-[#8B8FA8] hover:bg-[#252830] hover:text-[#E4E6EB]'
                  }`}
                >
                  <Icon size={16} className={isActive ? 'text-white' : 'text-[#8B8FA8]'} />
                  <span>{item.label}</span>
                  {item.path === '/control-room' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC4C3E] animate-pulse ml-0.5" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Perfil de Usuario y Acciones */}
        <div className="flex items-center gap-3 flex-shrink-0 pl-3 border-l border-[#2A2D35]/80">
          <div
            className="text-right cursor-pointer hover:opacity-80 transition-opacity hidden sm:block"
            onClick={() => setProfileModalOpen(true)}
            title="Haz clic para cambiar tu contraseña o ver tu perfil"
          >
            <span className="text-xs font-semibold text-[#E4E6EB] block leading-tight truncate max-w-[140px]">
              {user?.name || 'Usuario'}
            </span>
            <span className="text-[9px] font-mono text-[#8B8FA8] uppercase tracking-wider block">
              {user?.role}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={toggleTheme}
              className="p-1.5 text-[#8B8FA8] hover:text-[#E5A83B] hover:bg-[#252830] rounded-lg transition-colors cursor-pointer"
              title={theme === 'dark' ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              onClick={() => setProfileModalOpen(true)}
              className="p-1.5 text-[#8B8FA8] hover:text-[#3B82C4] hover:bg-[#252830] rounded-lg transition-colors cursor-pointer"
              title="Cambiar Contraseña"
            >
              <KeyRound size={16} />
            </button>
            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="p-1.5 text-[#8B8FA8] hover:text-[#DC4C3E] hover:bg-[#252830] rounded-lg transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Contenido Principal con 100% de Ancho */}
      <main className="flex-1 overflow-y-auto bg-[#14161A]">
        <ErrorBoundary fallbackTitle="Error al visualizar la sección actual">
          <Outlet />
        </ErrorBoundary>
      </main>

      <ProfileModal isOpen={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
    </div>
  );
}

