import "./e2e.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import AnalyticsRoutes from "./routes";

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={client}>
    <MemoryRouter initialEntries={["/dashboard"]}>
      <AnalyticsRoutes />
    </MemoryRouter>
  </QueryClientProvider>,
);
