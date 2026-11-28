// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button } from '@/components/ui/Button';

describe('Button', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders a semantic button with the requested form type', () => {
		const onClick = vi.fn();
		render(
			<Button onClick={onClick} type="submit">
				Send
			</Button>,
		);

		const button = screen.getByRole('button', { name: 'Send' });
		expect(button).toHaveAttribute('type', 'submit');
		button.click();
		expect(onClick).toHaveBeenCalledOnce();
	});

	it('renders an anchor with its navigation attributes', () => {
		render(
			<Button href="/contact" target="_blank" rel="noreferrer">
				Contact
			</Button>,
		);

		const link = screen.getByRole('link', { name: 'Contact' });
		expect(link).toHaveAttribute('href', '/contact');
		expect(link).toHaveAttribute('target', '_blank');
		expect(link).toHaveAttribute('rel', 'noreferrer');
		expect(link).not.toHaveAttribute('type');
	});

	it('marks a disabled link and blocks pointer activation', () => {
		render(
			<Button href="/private" disabled>
				Unavailable
			</Button>,
		);

		const link = screen.getByRole('link', { name: 'Unavailable' });
		expect(link).toHaveAttribute('aria-disabled', 'true');
		expect(link).toHaveStyle({ pointerEvents: 'none', opacity: '0.5' });
	});

	it('disables the button and keeps its label while loading', () => {
		render(<Button isLoading>Saving</Button>);

		const button = screen.getByRole('button', { name: 'Saving' });
		expect(button).toBeDisabled();
		expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
	});
});
