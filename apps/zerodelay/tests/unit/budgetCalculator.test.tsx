import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BudgetCalculator from '../../src/components/home/BudgetCalculator';

describe('BudgetCalculator', () => {
  it('prepares a WhatsApp consultation from the selected service and route', () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<BudgetCalculator />);

    fireEvent.change(screen.getByLabelText('¿Qué necesitas mover?'), { target: { value: 'Traslado de oficina' } });
    fireEvent.change(screen.getByLabelText('Origen'), { target: { value: 'Madrid' } });
    fireEvent.change(screen.getByLabelText('Destino'), { target: { value: 'Valencia' } });
    fireEvent.submit(screen.getByRole('button', { name: /preparar consulta/i }).closest('form')!);

    expect(open).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledWith(expect.stringContaining('https://wa.me/34912622712?text='), '_blank', 'noopener,noreferrer');
    const submittedUrl = new URL(open.mock.calls[0][0] as string);
    expect(submittedUrl.searchParams.get('text')).toContain('Tipo: Traslado de oficina');
    expect(submittedUrl.searchParams.get('text')).toContain('Origen: Madrid');
    expect(submittedUrl.searchParams.get('text')).toContain('Destino: Valencia');

    open.mockRestore();
  });
});
