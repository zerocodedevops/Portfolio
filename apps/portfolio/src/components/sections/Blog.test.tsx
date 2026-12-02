// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Blog } from "./Blog";

const { translations } = vi.hoisted(() => ({
	translations: {} as Record<string, string>,
}));

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => translations[key] ?? "" }),
}));
vi.mock("react-router-dom", async () => {
	const React = await import("react");
	return {
		Link: ({
			to,
			children,
			className,
		}: {
			to: string;
			children: ReactNode;
			className?: string;
		}) => React.createElement("a", { href: to, className }, children),
	};
});
vi.mock("@/components/ui", () => ({
	Card: ({
		children,
		className,
	}: {
		children: ReactNode;
		className?: string;
	}) => <div className={className}>{children}</div>,
}));
vi.mock("framer-motion", async () => {
	const React = await import("react");
	const motionTag =
		(tag: string) =>
		({
			children,
			variants: _variants,
			initial: _initial,
			whileInView: _whileInView,
			viewport: _viewport,
			...props
		}: React.HTMLAttributes<HTMLElement> & Record<string, unknown>) =>
			React.createElement(tag, props, children);
	return {
		motion: new Proxy({}, { get: (_target, tag: string) => motionTag(tag) }),
	};
});
vi.mock("@/data/articles", () => ({
	articles: [
		{
			id: 6,
			title: "Guía de negocio",
			excerpt: "Extracto de negocio",
			date: "Mar 2026",
			readTime: "5 min",
			category: "Negocio local",
			type: "business",
			image: "/business.webp",
			icon: () => <span aria-hidden="true">B</span>,
			content: "",
		},
		{
			id: 1,
			title: "Artículo técnico",
			excerpt: "Extracto técnico",
			date: "Ene 2026",
			readTime: "7 min",
			category: "Tecnología",
			type: "tech",
			image: "/tech.webp",
			icon: () => <span aria-hidden="true">T</span>,
			content: "",
		},
	],
}));
vi.mock("@/hooks/useScrollAnimation", () => ({
	fadeInUp: {},
	staggerContainer: {},
}));

describe("Blog", () => {
	beforeEach(() => {
		Object.keys(translations).forEach((key) => {
			delete translations[key];
		});
	});
	afterEach(cleanup);

	it("defaults to business articles and falls back to authored copy when translations are missing", () => {
		const { container } = render(<Blog />);
		expect(
			screen.getByRole("heading", { name: "Guías Prácticas para tu Web" }),
		).toBeInTheDocument();
		expect(
			screen.getByText(
				"Consejos para sacar más partido a tu presencia digital en Madrid.",
			),
		).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { level: 3, name: "Guía de negocio" }),
		).toBeInTheDocument();
		expect(screen.getByText("Negocio local")).toBeInTheDocument();
		expect(screen.getByText("Extracto de negocio")).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: /Guía de negocio/ }),
		).toHaveAttribute("href", "/blog/6");
		expect(container.querySelectorAll("img")).toHaveLength(1);
		expect(screen.queryByText("Artículo técnico")).not.toBeInTheDocument();
	});

	it("uses translated labels and shows only the technical collection", () => {
		translations["blog.items.1.title"] = "Ingeniería moderna";
		translations["blog.items.1.category"] = "IA";
		translations["blog.items.1.excerpt"] = "Una mirada a la ingeniería.";
		const { container } = render(<Blog type="tech" />);
		expect(
			screen.getByRole("heading", { name: "Últimas Reflexiones Técnicas" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { level: 3, name: "Ingeniería moderna" }),
		).toBeInTheDocument();
		expect(screen.getByText("IA")).toBeInTheDocument();
		expect(screen.getByText("Una mirada a la ingeniería.")).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: /Ingeniería moderna/ }),
		).toHaveAttribute("href", "/blog/1");
		expect(container.querySelector("img")).toHaveAttribute(
			"alt",
			"Ingeniería moderna",
		);
		expect(screen.queryByText("Guía de negocio")).not.toBeInTheDocument();
	});

	it("shows all articles when requested while using the technical heading", () => {
		const { container } = render(<Blog type="all" />);
		const section = within(container.querySelector("section")!);
		expect(
			section.getByRole("heading", { name: "Últimas Reflexiones Técnicas" }),
		).toBeInTheDocument();
		expect(
			section.getByRole("heading", { level: 3, name: "Guía de negocio" }),
		).toBeInTheDocument();
		expect(
			section.getByRole("heading", { level: 3, name: "Artículo técnico" }),
		).toBeInTheDocument();
		expect(section.getAllByText(/Leer más/)).toHaveLength(2);
	});
});
