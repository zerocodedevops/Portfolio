import { z } from "zod";

export const contactSchema = z.object({
  nombre: z.string().min(2, "El nombre es obligatorio"),
  telefono: z.string().min(9, "El teléfono no es válido"),
  tipoReforma: z.enum(["integral", "cocina", "baño", "otros"]),
});

export type ContactFormData = z.infer<typeof contactSchema>;
