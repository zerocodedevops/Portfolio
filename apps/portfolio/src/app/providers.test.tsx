// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { useQueryClient } from "@tanstack/react-query";
import { lazy, type ReactElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { queryClient } from "@/lib/queryClient";
import { Providers } from "./providers";

function QueryClientProbe() {
	const client = useQueryClient();
	return (
		<output data-testid="query-defaults">
			{String(client.getDefaultOptions().queries?.staleTime)}
		</output>
	);
}

describe("Providers", () => {
	afterEach(cleanup);

	it("provides the shared query client with the configured defaults", () => {
		render(
			<Providers>
				<QueryClientProbe />
			</Providers>,
		);
		expect(screen.getByTestId("query-defaults")).toHaveTextContent("30000");
		expect(queryClient.getDefaultOptions().queries?.refetchOnWindowFocus).toBe(
			false,
		);
	});

	it("shows its loading fallback while a child is suspended, then renders it", async () => {
		let resolveChild!: (module: { default: () => ReactElement }) => void;
		const SuspendedChild = lazy(
			() =>
				new Promise<{ default: () => ReactElement }>((resolve) => {
					resolveChild = resolve;
				}),
		);
		render(
			<Providers>
				<SuspendedChild />
			</Providers>,
		);
		expect(screen.getByText("Loading...")).toBeInTheDocument();
		await act(async () => {
			resolveChild({ default: () => <p>Contenido ya cargado</p> });
		});
		expect(screen.getByText("Contenido ya cargado")).toBeInTheDocument();
	});
});
