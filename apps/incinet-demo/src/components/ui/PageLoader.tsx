// Componente de carga global
export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-full min-h-screen bg-[#14161A]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-[#2A2D35] border-t-[#3B82C4] rounded-full animate-spin" />
        <span className="text-[#8B8FA8] text-sm">Cargando…</span>
      </div>
    </div>
  );
}
