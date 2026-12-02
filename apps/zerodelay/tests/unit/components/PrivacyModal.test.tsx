import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PrivacyModal from '../../../src/components/common/PrivacyModal';

describe('PrivacyModal', () => {
  it('does not render when closed and reports close actions from the modal', () => {
    const onClose = vi.fn();
    const { rerender } = render(<PrivacyModal isOpen={false} onClose={onClose} />);
    expect(screen.queryByText('Configuración de privacidad')).not.toBeInTheDocument();

    rerender(<PrivacyModal isOpen onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar configuración' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('switches tabs, toggles optional categories and services, and keeps essential cookies locked', () => {
    render(<PrivacyModal isOpen onClose={vi.fn()} />);
    const categories = screen.getByText('Marketing').parentElement!;
    const marketing = within(categories).getByRole('button');
    expect(marketing).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(marketing);
    expect(marketing).toHaveAttribute('aria-pressed', 'false');

    const essential = within(screen.getByText('Esencial').parentElement!).getByRole('button');
    expect(essential).toBeDisabled();
    expect(essential).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Servicios' }));
    fireEvent.click(screen.getByRole('button', { name: 'Categorías' }));
    expect(screen.getByText('Marketing')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Servicios' }));
    expect(screen.getByText('Google Analytics')).toBeInTheDocument();
    const analytics = within(screen.getByText('Google Analytics').parentElement!).getByRole('button');
    expect(analytics).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(analytics);
    expect(analytics).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('reCAPTCHA')).toBeInTheDocument();
  });

  it('toggles each optional category and service and reports every footer action', () => {
    const onClose = vi.fn();
    render(<PrivacyModal isOpen onClose={onClose} />);

    for (const title of ['Marketing', 'Funcional']) {
      const toggle = within(screen.getByText(title).parentElement!).getByRole('button');
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
    }

    fireEvent.click(screen.getByRole('button', { name: 'Servicios' }));
    for (const title of ['Google Ads', 'Google Analytics', 'Google Fonts', 'Google Maps', 'Google Tag Manager', 'reCAPTCHA']) {
      const toggle = within(screen.getByText(title).parentElement!).getByRole('button');
      expect(toggle).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(toggle);
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
    }

    for (const action of ['Guardar configuración', 'Denegar', 'Aceptar todo']) {
      fireEvent.click(screen.getByRole('button', { name: action }));
    }
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});
