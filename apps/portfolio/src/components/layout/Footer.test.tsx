// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Footer } from "./Footer";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock("react-router-dom", () => ({ useNavigate: () => navigate }));
vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}));

describe("Footer", () => {
	beforeEach(() => {
		navigate.mockReset();
		globalThis.scrollTo = vi.fn();
	});
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it("renders the brand, current year, social links and all navigation/resources", () => {
		render(<Footer />);
		expect(screen.getByRole("contentinfo")).toBeInTheDocument();
		expect(
			screen.getByRole("img", { name: "ZeroCode DevOps" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(`© ${new Date().getFullYear()} ZeroCode DevOps`),
		).toBeInTheDocument();
		for (const label of [
			"Estudio",
			"Servicios",
			"Proyectos",
			"Metodología",
			"Tarifas",
			"FAQs",
			"Contacto",
			"Aviso legal",
			"Privacidad",
			"Cookies",
		]) {
			expect(
				screen.getByRole("link", { name: new RegExp(label) }),
			).toBeInTheDocument();
		}
		expect(screen.getByRole("link", { name: "Email" })).toHaveAttribute(
			"href",
			"mailto:admin@zerocode-devops.com",
		);
		expect(screen.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
			"href",
			"https://wa.me/34912622712",
		);
	});

	it("scrolls to an existing section and navigates to the home page when it is missing", () => {
		const section = document.createElement("div");
		section.id = "sobre-mi";
		section.scrollIntoView = vi.fn();
		document.body.append(section);
		const query = vi
			.spyOn(document, "querySelector")
			.mockImplementation((selector) =>
				selector === "#sobre-mi" ? section : null,
			);
		render(<Footer />);
		fireEvent.click(screen.getByRole("link", { name: /Estudio/ }));
		expect(query).toHaveBeenCalledWith("#sobre-mi");
		expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
		expect(navigate).not.toHaveBeenCalled();
		query.mockReturnValue(null);
		fireEvent.click(screen.getByRole("link", { name: /Servicios/ }));
		expect(navigate).toHaveBeenCalledWith("/");
		section.remove();
	});

	it("navigates to legal routes and scrolls to the top after route changes", () => {
		render(<Footer />);
		fireEvent.click(screen.getByRole("link", { name: "Aviso legal" }));
		expect(navigate).toHaveBeenCalledWith("/aviso-legal");
		expect(globalThis.scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: "smooth",
		});
	});

	it("returns to the top from the accessible scroll button and brand logo", () => {
		render(<Footer />);
		fireEvent.click(
			screen.getByRole("button", { name: "footer.scrollButton" }),
		);
		expect(globalThis.scrollTo).toHaveBeenCalledWith({
			top: 0,
			behavior: "smooth",
		});
		fireEvent.click(screen.getByRole("link", { name: "ZeroCode DevOps" }));
		expect(navigate).toHaveBeenCalledWith("/");
	});

	it("retries a hash scroll after navigation when the anchor is added later", () => {
		vi.useFakeTimers();
		const query = vi.spyOn(document, "querySelector").mockReturnValue(null);
		render(<Footer />);
		fireEvent.click(screen.getByRole("link", { name: /Proyectos/ }));
		expect(navigate).toHaveBeenCalledWith("/");
		const section = document.createElement("div");
		section.scrollIntoView = vi.fn();
		query.mockReturnValue(section);
		vi.advanceTimersByTime(100);
		expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
	});

	it("absorbs rejected route navigation without leaking a rejection", async () => {
		navigate.mockRejectedValueOnce(new Error("route transition failed"));
		render(<Footer />);
		fireEvent.click(screen.getByRole("link", { name: "Aviso legal" }));
		await Promise.resolve();
		expect(navigate).toHaveBeenCalledWith("/aviso-legal");
	});
});
