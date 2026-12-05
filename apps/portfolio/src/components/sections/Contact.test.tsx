// @vitest-environment jsdom
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Contact } from "./Contact";

const { send, toastSuccess, toastError, captchaReset } = vi.hoisted(() => ({
	send: vi.fn(),
	toastSuccess: vi.fn(),
	toastError: vi.fn(),
	captchaReset: vi.fn(),
}));

vi.mock("@emailjs/browser", () => ({ default: { send } }));
vi.mock("sileo", () => ({
	sileo: { success: toastSuccess, error: toastError },
}));
vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("@/components/ui/Magnetic", () => ({
	Magnetic: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
}));
vi.mock("@/hooks/useScrollAnimation", () => ({
	slideInLeft: {},
	slideInRight: {},
}));
vi.mock("@/components/RecaptchaV2", async () => {
	const React = await import("react");
	return {
		RecaptchaV2: React.forwardRef<
			unknown,
			{ onTokenChange: (token: string) => void; onError: () => void }
		>(({ onTokenChange, onError }, ref) => {
			React.useImperativeHandle(ref, () => ({ reset: captchaReset }));
			return React.createElement(
				"div",
				{ "data-testid": "captcha" },
				React.createElement(
					"button",
					{ type: "button", onClick: () => onTokenChange("captcha-token") },
					"Resolver captcha",
				),
				React.createElement(
					"button",
					{ type: "button", onClick: onError },
					"Error captcha",
				),
			);
		}),
	};
});

vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motionTag =
		(tag: string) =>
		({
			children,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) => {
			const {
				variants: _variants,
				initial: _initial,
				animate: _animate,
				exit: _exit,
				viewport: _viewport,
				whileInView: _whileInView,
				...htmlProps
			} = props;
			return React.createElement(tag, htmlProps, children);
		};
	return {
		AnimatePresence: ({ children }: { children: React.ReactNode }) => (
			<>{children}</>
		),
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
	};
});

const fillValidForm = () => {
	fireEvent.change(screen.getByLabelText("contact.form.name"), {
		target: { value: "Ana Pérez" },
	});
	fireEvent.change(screen.getByLabelText("contact.form.email"), {
		target: { value: "ana@example.com" },
	});
	fireEvent.change(screen.getByLabelText("contact.form.subject"), {
		target: { value: "Consulta web" },
	});
	fireEvent.change(screen.getByLabelText("contact.form.message"), {
		target: { value: "Quiero una web para mi negocio." },
	});
};

const submit = () =>
	fireEvent.submit(document.querySelector<HTMLFormElement>("#contacto form")!);

describe("Contact form", () => {
	beforeEach(() => {
		send.mockReset();
		toastSuccess.mockReset();
		toastError.mockReset();
		captchaReset.mockReset();
		vi.stubEnv("VITE_RECAPTCHA_SITE_KEY", "site-key");
		vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "service-id");
		vi.stubEnv("VITE_EMAILJS_TEMPLATE_ID", "template-id");
		vi.stubEnv("VITE_EMAILJS_PUBLIC_KEY", "public-key");
	});

	afterEach(() => {
		cleanup();
		vi.unstubAllEnvs();
	});

	it("shows validation feedback and never sends invalid form data", async () => {
		render(<Contact />);
		submit();

		await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(4));
		expect(screen.getByLabelText("contact.form.name")).toHaveAttribute(
			"aria-invalid",
			"true",
		);
		expect(screen.getByLabelText("contact.form.name")).toHaveAttribute(
			"aria-describedby",
			"name-error",
		);
		expect(screen.getByLabelText("contact.form.email")).toHaveAttribute(
			"aria-describedby",
			"email-error",
		);
		expect(screen.getByLabelText("contact.form.subject")).toHaveAttribute(
			"aria-describedby",
			"subject-error",
		);
		expect(screen.getByLabelText("contact.form.message")).toHaveAttribute(
			"aria-describedby",
			"message-error",
		);
		expect(send).not.toHaveBeenCalled();
	});

	it("requests CAPTCHA only after valid fields and sends the verified payload", async () => {
		send.mockResolvedValueOnce({ status: 200 });
		render(<Contact />);
		fillValidForm();
		submit();

		await screen.findByTestId("captcha");
		expect(screen.getByRole("alert")).toHaveTextContent(
			"La verificación de seguridad se está cargando.",
		);
		fireEvent.click(screen.getByRole("button", { name: "Resolver captcha" }));
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		submit();

		await waitFor(() => expect(send).toHaveBeenCalledOnce());
		expect(send).toHaveBeenCalledWith(
			"service-id",
			"template-id",
			expect.objectContaining({
				name: "Ana Pérez",
				from_name: "Ana Pérez",
				email: "ana@example.com",
				reply_to: "ana@example.com",
				subject: "Consulta web",
				message: "Quiero una web para mi negocio.",
				"g-recaptcha-response": "captcha-token",
			}),
			"public-key",
		);
		expect(await screen.findByRole("status")).toHaveTextContent(
			"contact.form.success",
		);
		expect(toastSuccess).toHaveBeenCalledOnce();
		expect(captchaReset).toHaveBeenCalledOnce();
		expect(screen.getByLabelText("contact.form.name")).toHaveValue("");
	});

	it("shows a translated error and an encoded email fallback when EmailJS is not configured", async () => {
		vi.stubEnv("VITE_EMAILJS_SERVICE_ID", "");
		render(<Contact />);
		fillValidForm();
		submit();
		await screen.findByTestId("captcha");
		fireEvent.click(screen.getByRole("button", { name: "Resolver captcha" }));
		submit();

		const error = await screen.findByRole("alert");
		expect(error).toHaveTextContent("contact.form.notConfigured");
		expect(error.querySelector("a")).toHaveAttribute(
			"href",
			"mailto:admin@zerocode-devops.com?subject=Consulta%20web&body=Nombre%3A%20Ana%20P%C3%A9rez%0ACorreo%3A%20ana%40example.com%0A%0AQuiero%20una%20web%20para%20mi%20negocio.",
		);
		expect(send).not.toHaveBeenCalled();
		expect(toastError).toHaveBeenCalled();
	});

	it("reports provider failures and resets CAPTCHA while preserving the form for retry", async () => {
		send.mockRejectedValueOnce(new Error("temporary provider failure"));
		render(<Contact />);
		fillValidForm();
		submit();
		await screen.findByTestId("captcha");
		fireEvent.click(screen.getByRole("button", { name: "Resolver captcha" }));
		submit();

		const error = await screen.findByRole("alert");
		expect(error).toHaveTextContent("contact.form.error");
		expect(error.querySelector("a")).toHaveAttribute(
			"href",
			expect.stringContaining("subject=Consulta%20web"),
		);
		expect(captchaReset).toHaveBeenCalledOnce();
		expect(screen.getByLabelText("contact.form.name")).toHaveValue("Ana Pérez");
		expect(toastError).toHaveBeenCalledOnce();
	});

	it("keeps the honeypot silent without rendering CAPTCHA or sending data", async () => {
		render(<Contact />);
		fillValidForm();
		fireEvent.change(document.getElementById("companyWebsite")!, {
			target: { value: "spam.example" },
		});
		submit();

		expect(screen.queryByTestId("captcha")).not.toBeInTheDocument();
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		expect(send).not.toHaveBeenCalled();
	});

	it("announces CAPTCHA load failure and keeps the direct email fallback available", async () => {
		render(<Contact />);
		fillValidForm();
		submit();
		await screen.findByTestId("captcha");
		fireEvent.click(screen.getByRole("button", { name: "Error captcha" }));

		const alert = screen.getByRole("alert");
		expect(alert).toHaveTextContent(
			"No se pudo cargar la protección antispam.",
		);
		expect(alert.querySelector("a")).toHaveAttribute(
			"href",
			"mailto:admin@zerocode-devops.com",
		);
		expect(send).not.toHaveBeenCalled();
	});

	it("clears CAPTCHA error feedback when the widget reports a new token", async () => {
		render(<Contact />);
		fillValidForm();
		submit();
		await screen.findByTestId("captcha");
		fireEvent.click(screen.getByRole("button", { name: "Error captcha" }));
		expect(screen.getByRole("alert")).toHaveTextContent(
			"No se pudo cargar la protección antispam.",
		);
		fireEvent.click(screen.getByRole("button", { name: "Resolver captcha" }));
		expect(screen.queryByRole("alert")).not.toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Enviar consulta" }),
		).toBeEnabled();
	});

	it("provides direct contact and disables submissions while CAPTCHA is unconfigured", async () => {
		vi.stubEnv("VITE_RECAPTCHA_SITE_KEY", "");
		render(<Contact />);
		expect(screen.getByRole("status")).toHaveTextContent(
			"El envío del formulario está pendiente de configurar la protección antispam.",
		);
		expect(
			document.querySelector('a[href="https://wa.me/34912622712"]'),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Formulario no disponible" }),
		).toBeDisabled();
	});
});
