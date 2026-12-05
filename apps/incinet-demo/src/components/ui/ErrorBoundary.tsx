import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { OctagonAlert, RefreshCw, Home } from 'lucide-react';
import { Button } from './Button';

interface Props {
  children?: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[InciNet CIS ErrorBoundary] Error no controlado capturado:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  private handleNavigateHome = () => {
    this.setState({ hasError: false, error: null });
    window.location.hash = '/control-room';
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] h-full flex flex-col items-center justify-center p-8 bg-[#14161A] text-[#E4E6EB] text-center select-none">
          <div className="p-4 bg-[#DC4C3E]/15 border border-[#DC4C3E]/30 rounded-2xl mb-4 text-[#DC4C3E] shadow-xl animate-pulse">
            <OctagonAlert size={48} />
          </div>

          <h2 className="text-xl font-bold tracking-wide text-[#E4E6EB] mb-2">
            {this.props.fallbackTitle || 'Ha ocurrido un error en este componente'}
          </h2>

          <p className="text-xs text-[#8B8FA8] max-w-md mb-6 leading-relaxed">
            Se ha interrumpido el renderizado para proteger la estabilidad de la Sala de Control. Puedes reintentar la carga del módulo o volver al panel principal.
          </p>

          {this.state.error && (
            <div className="max-w-xl w-full bg-[#1E2126] border border-[#2A2D35] rounded-xl p-3 text-left mb-6 overflow-hidden">
              <span className="text-[10px] uppercase font-mono text-[#8B8FA8] block mb-1">Detalle del error:</span>
              <p className="text-xs font-mono text-[#DC4C3E] truncate">{this.state.error.message}</p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={this.handleNavigateHome} className="flex items-center gap-2 text-xs">
              <Home size={14} />
              Volver al Inicio
            </Button>
            <Button variant="primary" onClick={this.handleReset} className="flex items-center gap-2 text-xs">
              <RefreshCw size={14} />
              Recargar Módulo
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
