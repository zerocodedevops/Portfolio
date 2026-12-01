// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@emailjs/browser', () => ({ default: { send: vi.fn() } }));
vi.mock('sileo', () => ({ sileo: { success: vi.fn(), error: vi.fn() } }));

import emailjs from '@emailjs/browser';
import { calculatePricingTotal, PricingConfigurator } from './PricingConfigurator';

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
	vi.unstubAllEnvs();
	vi.useRealTimers();
});

describe('PricingConfigurator selection and estimate', () => {
	it('selects a priced option by pointer and keyboard and recalculates the email total', async () => {
		vi.stubEnv('VITE_EMAILJS_SERVICE_ID', 'service_hth4z7n');
		vi.stubEnv('VITE_EMAILJS_TEMPLATE_ID', 'template_ucm5yep');
		vi.stubEnv('VITE_EMAILJS_PUBLIC_KEY', 'O_-FDDvpOCMwqGv1I');
		vi.mocked(emailjs.send).mockResolvedValue({ status: 200, text: 'OK' });
		render(<PricingConfigurator />);
		const home = screen.getByRole('checkbox', { name: /Página de Inicio/ });
		const seo = screen.getByRole('checkbox', { name: /SEO Google/ });

		fireEvent.click(home);
		fireEvent.keyDown(seo, { key: 'Enter' });
		expect(home).toHaveAttribute('aria-checked', 'true');
		expect(seo).toHaveAttribute('aria-checked', 'true');
		fireEvent.click(screen.getByRole('button', { name: 'Solicitar Presupuesto' }));
		fireEvent.change(screen.getByPlaceholderText('Tu nombre completo'), { target: { value: 'Ada Lovelace' } });
		fireEvent.change(screen.getByPlaceholderText('Email de contacto'), { target: { value: 'ada@example.com' } });
		fireEvent.click(screen.getByRole('button', { name: 'Enviar Solicitud' }));

		await screen.findByText('Enviado con éxito');
		expect(emailjs.send).toHaveBeenCalledWith(
			'service_hth4z7n',
			'template_ucm5yep',
			expect.objectContaining({
				subject: 'Solicitud de Presupuesto - 550€',
				message: expect.stringContaining('TOTAL ESTIMADO: 550€'),
			}),
			'O_-FDDvpOCMwqGv1I',
		);
	});

	it('supports pack selection, adds an extra and toggles the pack off with keyboard', async () => {
		render(<PricingConfigurator />);
		const basicPack = screen.getByRole('button', { name: /Pack Básico/ });
		fireEvent.keyDown(basicPack, { key: ' ' });
		expect(basicPack).toHaveAttribute('aria-pressed', 'true');

		const seo = screen.getByRole('checkbox', { name: /SEO Google/ });
		fireEvent.keyDown(seo, { key: ' ' });
		expect(seo).toHaveAttribute('aria-checked', 'true');
		expect(calculatePricingTotal({ inicio: true, servicios: true, contacto: true, ubicacion: true, responsive: true, ssl: true, rgpd: true, hosting: true, dominio: true, soporte: true, 'seo-google': true }, 'basico')).toBe(1000);
		fireEvent.keyDown(basicPack, { key: 'Enter' });
		await waitFor(() => expect(screen.queryByRole('button', { name: 'Solicitar Presupuesto' })).not.toBeInTheDocument());
		expect(basicPack).toHaveAttribute('aria-pressed', 'false');
	});

	it('asks before removing an included option and updates state only after acceptance', async () => {
		const confirm = vi.spyOn(window, 'confirm');
		render(<PricingConfigurator />);
		fireEvent.click(screen.getByRole('button', { name: /Pack Básico/ }));
		const home = screen.getByRole('checkbox', { name: /Página de Inicio/ });
		confirm.mockReturnValueOnce(false);
		fireEvent.click(home);
		expect(home).toHaveAttribute('aria-checked', 'true');

		confirm.mockReturnValueOnce(true);
		fireEvent.click(home);
		expect(home).toHaveAttribute('aria-checked', 'false');
		const selectedPack = screen.getByRole('button', { name: /Pack Básico/ });
		expect(selectedPack).toHaveAttribute('aria-pressed', 'false');
	});

	it('validates contact fields and keeps submission blocked while they are invalid', async () => {
		const { container } = render(<PricingConfigurator />);
		fireEvent.click(container.querySelector('.grid.md\\:grid-cols-2 > div')!);
		const requestButton = await screen.findByText('Solicitar Presupuesto');
		fireEvent.click(requestButton);
		fireEvent.click(screen.getByText('Enviar Solicitud'));

		expect(await screen.findByText('El nombre es demasiado corto')).toBeInTheDocument();
		expect(emailjs.send).not.toHaveBeenCalled();
	});
});
