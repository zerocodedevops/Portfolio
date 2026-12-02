// @vitest-environment jsdom
import { cleanup, render, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it } from "vitest";
import PymesFaq from "./PymesFaq";

describe("PymesFaq", () => {
	afterEach(cleanup);

	it("presents all seven questions with their corresponding answers", () => {
		const { container } = render(<PymesFaq />);
		const section = container.querySelector("section")!;
		expect(
			within(section).getByRole("heading", {
				level: 2,
				name: "Preguntas frecuentes (FAQ)",
			}),
		).toBeInTheDocument();
		const questions = [
			[
				"¿Cuánto cuesta contratar un diseñador web para mi empresa en Madrid?",
				/profesional parte de 700€.*1\.400€/,
			],
			[
				"¿Qué incluye el servicio de creación de página web para pymes?",
				/diseño a medida.*optimización de velocidad.*textos legales/,
			],
			["¿Cuánto tarda en estar lista?", /entre 2 y 4 semanas/],
			[
				"¿Tengo que saber de informática para gestionar mi web?",
				/formación básica/,
			],
			["¿La web será mía al 100%?", /dominio y el hosting estén a tu nombre/],
			[
				"¿Por qué necesito una web si ya tengo redes sociales?",
				/control total de tu negocio/,
			],
			[
				"¿Trabajas solo en Madrid o también online?",
				/clientes de toda España de forma 100% online/,
			],
		] as const;

		expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(
			questions.length,
		);
		for (const [question, answer] of questions) {
			const heading = within(section).getByRole("heading", {
				level: 3,
				name: question,
			});
			expect(heading.nextElementSibling).toHaveTextContent(answer);
		}
	});
});
