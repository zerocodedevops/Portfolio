import { useQuery } from '@tanstack/react-query';
import { PageLoader } from '../components/ui/PageLoader';
import { apiClient } from '../api/client';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface WorkOrder {
  id: string;
  incidentId: string;
  company?: { name: string };
  assignedBy?: { name: string };
  status: string;
  createdAt: string;
}

export function WorkOrdersPage() {
  const { data: workOrders, isLoading } = useQuery<WorkOrder[]>({
    queryKey: ['work-orders'],
    queryFn: async () => {
      const { data } = await apiClient.get('/work-orders').catch(() => ({ data: [] }));
      return data;
    },
  });

  if (isLoading) return <PageLoader />;

  return (
    <div className="p-6 h-full flex flex-col bg-[#14161A] space-y-6 overflow-y-auto">
      <div>
        <h1 className="text-2xl font-semibold text-[#E4E6EB]">Órdenes de Trabajo (Work Orders)</h1>
        <p className="text-sm text-[#8B8FA8] mt-1">Gestión y seguimiento de servicios externos y mantenimiento</p>
      </div>

      <div className="bg-[#1E2126] border border-[#2A2D35] rounded-xl overflow-hidden flex-1 flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#252830] border-b border-[#2A2D35] uppercase tracking-wider text-[#8B8FA8] font-medium">
                <th className="px-4 py-3">ID Orden</th>
                <th className="px-4 py-3">Incidencia</th>
                <th className="px-4 py-3">Proveedor Asignado</th>
                <th className="px-4 py-3">Asignado Por</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Fecha Asignación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2D35]">
              {workOrders?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[#55596B]">
                    No se encontraron órdenes de trabajo registradas.
                  </td>
                </tr>
              ) : (
                workOrders?.map((wo) => (
                  <tr key={wo.id} className="hover:bg-[#252830]/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-[#8B8FA8]">{wo.id.split('-')[0]}</td>
                    <td className="px-4 py-3 font-mono text-[#3B82C4]">INC-{wo.incidentId.split('-')[0]}</td>
                    <td className="px-4 py-3 font-medium text-[#E4E6EB]">{wo.company?.name || 'Interno'}</td>
                    <td className="px-4 py-3 text-[#8B8FA8]">{wo.assignedBy?.name || 'Sistema'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-[10px] uppercase font-semibold bg-[#E5A83B]/20 text-[#E5A83B] border border-[#E5A83B]/30">
                        {wo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[#55596B]">
                      {wo.createdAt ? format(new Date(wo.createdAt), 'dd MMM yyyy HH:mm', { locale: es }) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
