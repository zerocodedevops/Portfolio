import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  StatusBadge,
  SeverityBadge,
  MaintenanceTypeBadge,
  SymptomTypeBadge,
  SEVERITY_CONFIG,
} from "./Badge";

describe("StatusBadge", () => {
  const statuses = ["activa", "pospuesta", "pendiente_validacion", "cerrada"] as const;

  statuses.forEach((status) => {
    it(`renderiza el label correcto para status="${status}"`, () => {
      render(<StatusBadge status={status} />);
      const labels: Record<typeof status, string> = {
        activa: "Activa",
        pospuesta: "Pospuesta",
        pendiente_validacion: "Pend. Validación",
        cerrada: "Cerrada",
      };
      expect(screen.getByText(labels[status])).toBeInTheDocument();
    });
  });

  it("aplica animate-pulse solo cuando status=activa y pulse=true", () => {
    const { container } = render(<StatusBadge status="activa" pulse />);
    expect(container.firstChild).toHaveClass("animate-pulse");
  });

  it("NO aplica animate-pulse cuando status=cerrada y pulse=true", () => {
    const { container } = render(<StatusBadge status="cerrada" pulse />);
    expect(container.firstChild).not.toHaveClass("animate-pulse");
  });

  it("NO aplica animate-pulse cuando pulse=false (por defecto)", () => {
    const { container } = render(<StatusBadge status="activa" />);
    expect(container.firstChild).not.toHaveClass("animate-pulse");
  });
});

describe("SeverityBadge", () => {
  const severities = ["baja", "media", "alta", "critica"] as const;

  severities.forEach((sev) => {
    it(`muestra label correcto para severidad="${sev}"`, () => {
      render(<SeverityBadge severity={sev} />);
      expect(screen.getByText(SEVERITY_CONFIG[sev].label)).toBeInTheDocument();
    });
  });
});

describe("MaintenanceTypeBadge", () => {
  it("muestra PREVENTIVO para tipo preventivo", () => {
    render(<MaintenanceTypeBadge type="preventivo" />);
    expect(screen.getByText("PREVENTIVO")).toBeInTheDocument();
  });

  it("muestra CORRECTIVO para tipo correctivo", () => {
    render(<MaintenanceTypeBadge type="correctivo" />);
    expect(screen.getByText("CORRECTIVO")).toBeInTheDocument();
  });
});

describe("SymptomTypeBadge", () => {
  it("renderiza Alarma para tipo alarma", () => {
    render(<SymptomTypeBadge type="alarma" />);
    expect(screen.getByText(/alarma/i)).toBeInTheDocument();
  });

  it("renderiza Avería para tipo averia", () => {
    render(<SymptomTypeBadge type="averia" />);
    expect(screen.getByText(/aver/i)).toBeInTheDocument();
  });

  it("renderiza Sabotaje para tipo sabotaje", () => {
    render(<SymptomTypeBadge type="sabotaje" />);
    expect(screen.getByText(/sabotaje/i)).toBeInTheDocument();
  });

  it("renderiza el tipo como texto plano para tipos desconocidos", () => {
    render(<SymptomTypeBadge type="otro" />);
    expect(screen.getByText("otro")).toBeInTheDocument();
  });
});
